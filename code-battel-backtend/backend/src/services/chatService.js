import { supabase } from '../config/supabase.js';

export const saveMessage = async (roomId, senderId, content) => {
  const { data: message, error } = await supabase
    .from('messages')
    .insert([
      {
        room_id: roomId,
        sender_id: senderId,
        content,
        created_at: new Date(),
      },
    ])
    .select('*, profiles(username)')
    .single();

  if (error) throw error;
  return message;
};

export const getMessages = async (roomId, { limit = 50, beforeTimestamp }) => {
  let query = supabase
    .from('messages')
    .select('*, profiles(username)')
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (beforeTimestamp) {
    query = query.lt('created_at', beforeTimestamp);
  }

  const { data: messages, error } = await query;
  if (error) throw error;
  
  // Return in chronological order
  return messages.reverse();
};
