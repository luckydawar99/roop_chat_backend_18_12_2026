import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { DocumentData, DocumentSnapshot, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { pool } from '../config/db';
import { firestore } from '../config/firebase';
import { HttpError } from '../utils/errors';
import { ChatSummary, Message } from '../types';

function messagesRef(chatId: number) {
  return firestore.collection('chats').doc(String(chatId)).collection('messages');
}

function iso(value: unknown): string | null {
  return value instanceof Timestamp ? value.toDate().toISOString() : null;
}

function toMessage(doc: DocumentSnapshot<DocumentData>): Message {
  const data = doc.data() as DocumentData;
  const readBy: Record<string, string | null> = {};
  for (const [userId, ts] of Object.entries(data.readBy || {})) {
    readBy[userId] = iso(ts);
  }
  return {
    id: doc.id,
    senderId: data.senderId,
    text: data.text,
    createdAt: iso(data.createdAt),
    readBy,
  };
}

async function assertChatExists(chatId: number): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id FROM chats WHERE id = ?', [chatId]);
  if (rows.length === 0) throw new HttpError(404, 'chat not found');
}

async function assertMember(chatId: number, userId: number): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?',
    [chatId, userId]
  );
  if (rows.length === 0) throw new HttpError(403, 'user is not a member of this chat');
}

async function getMessageDoc(chatId: number, messageId: string) {
  const ref = messagesRef(chatId).doc(messageId);
  const doc = await ref.get();
  if (!doc.exists) throw new HttpError(404, 'message not found');
  return ref;
}

async function findChatId(pairKey: string): Promise<number | null> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id FROM chats WHERE pair_key = ?', [pairKey]);
  return rows.length > 0 ? (rows[0].id as number) : null;
}

export async function createOrGetChat(userAId: number, userBId: number): Promise<number> {
  if (userAId === userBId) throw new HttpError(400, 'cannot create a chat with the same user');

  const [users] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE id IN (?, ?)', [
    userAId,
    userBId,
  ]);
  if (users.length !== 2) throw new HttpError(404, 'user not found');

  const pairKey = `${Math.min(userAId, userBId)}_${Math.max(userAId, userBId)}`;
  const existing = await findChatId(pairKey);
  if (existing !== null) return existing;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query<ResultSetHeader>('INSERT INTO chats (pair_key) VALUES (?)', [pairKey]);
    await conn.query('INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?), (?, ?)', [
      result.insertId,
      userAId,
      result.insertId,
      userBId,
    ]);
    await conn.commit();
    return result.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function sendMessage(chatId: number, senderId: number, text: string): Promise<Message> {
  await assertChatExists(chatId);
  await assertMember(chatId, senderId);

  const ref = messagesRef(chatId).doc();
  await ref.set({
    senderId,
    text,
    createdAt: FieldValue.serverTimestamp(),
    readBy: {},
  });
  return toMessage(await ref.get());
}

export async function getMessages(chatId: number, limit: number): Promise<Message[]> {
  await assertChatExists(chatId);

  const snapshot = await messagesRef(chatId).orderBy('createdAt', 'desc').limit(limit).get();
  return snapshot.docs.map(toMessage).reverse();
}

export async function markMessageRead(chatId: number, messageId: string, userId: number): Promise<void> {
  await assertChatExists(chatId);
  await assertMember(chatId, userId);
  const ref = await getMessageDoc(chatId, messageId);
  await ref.update({ [`readBy.${userId}`]: FieldValue.serverTimestamp() });
}

export async function updateLastSeen(chatId: number, userId: number, messageId: string): Promise<void> {
  await assertChatExists(chatId);
  await assertMember(chatId, userId);
  await getMessageDoc(chatId, messageId);

  await firestore
    .collection('chats')
    .doc(String(chatId))
    .collection('members')
    .doc(String(userId))
    .set({ lastSeenMessageId: messageId, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
}

export async function listUserChats(userId: number): Promise<ChatSummary[]> {
  const [users] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE id = ?', [userId]);
  if (users.length === 0) throw new HttpError(404, 'user not found');

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT c.id, c.created_at, GROUP_CONCAT(m2.user_id) AS member_ids
     FROM chat_members m1
     JOIN chats c ON c.id = m1.chat_id
     JOIN chat_members m2 ON m2.chat_id = c.id
     WHERE m1.user_id = ?
     GROUP BY c.id, c.created_at
     ORDER BY c.id DESC`,
    [userId]
  );
  return rows.map((row) => ({
    id: row.id,
    memberIds: String(row.member_ids).split(',').map(Number),
    createdAt: row.created_at,
  }));
}
