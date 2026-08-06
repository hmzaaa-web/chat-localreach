import { Router } from 'express';
import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function publicMessage(message, userId) {
  const hidden = message.deletedForEveryone || message.deletedFor?.some((id) => id.equals(userId));
  return { id: message._id.toString(), text: hidden ? 'Message deleted' : message.text, time: message.createdAt, mine: message.sender?._id?.equals(userId) || message.sender?.equals?.(userId), deleted: hidden, senderId: message.sender?._id?.toString?.() || message.sender?.toString?.() };
}

function publicConversation(conversation, userId) {
  const other = conversation.participants.find((participant) => !participant._id.equals(userId));
  return { id: conversation._id.toString(), person: other?.toPublicJSON?.() || other, unread: conversation.unreadBy?.get(userId.toString()) || 0, lastMessage: conversation.lastMessage?.text ? { text: conversation.lastMessage.text, time: conversation.lastMessage.createdAt, mine: conversation.lastMessage.sender?.equals?.(userId) } : null };
}

async function getConversationForUser(id, userId) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Conversation.findOne({ _id: id, participants: userId }).populate('participants').sort({ lastMessageAt: -1, updatedAt: -1 });
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const acceptedConnections = await ConnectionRequest.find({
      status: 'accepted',
      $or: [{ from: req.user._id }, { to: req.user._id }],
    }).select('from to').lean();
    await Promise.all(acceptedConnections.map(async ({ from, to }) => {
      const existing = await Conversation.findOne({
        participants: { $all: [from, to] },
        $expr: { $eq: [{ $size: '$participants' }, 2] },
      });
      if (!existing) await Conversation.create({ participants: [from, to], unreadBy: new Map() });
    }));
    const conversations = await Conversation.find({ participants: req.user._id, deletedFor: { $ne: req.user._id } }).populate('participants').sort({ lastMessageAt: -1, updatedAt: -1 });
    return res.json({ conversations: conversations.map((conversation) => publicConversation(conversation, req.user._id)) });
  } catch (error) { return next(error); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const participant = await User.findById(req.body.participantId);
    if (!participant || participant._id.equals(req.user._id)) return res.status(400).json({ error: 'A valid conversation participant is required' });
    const connected = await ConnectionRequest.exists({
      status: 'accepted',
      $or: [
        { from: req.user._id, to: participant._id },
        { from: participant._id, to: req.user._id },
      ],
    });
    if (!connected) return res.status(403).json({ error: 'Accept the connection request before starting a chat' });
    let conversation = await Conversation.findOne({ participants: { $all: [req.user._id, participant._id] }, $expr: { $eq: [{ $size: '$participants' }, 2] } }).sort({ lastMessageAt: -1, updatedAt: -1 }).populate('participants');
    if (!conversation) conversation = await Conversation.create({ participants: [req.user._id, participant._id], unreadBy: new Map() }).then((created) => created.populate('participants'));
    else if (conversation.deletedFor?.some((userId) => userId.equals(req.user._id))) {
      await Conversation.updateOne({ _id: conversation._id }, { $pull: { deletedFor: req.user._id } });
    }
    return res.status(201).json({ conversation: publicConversation(conversation, req.user._id) });
  } catch (error) { return next(error); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const conversation = await getConversationForUser(req.params.id, req.user._id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    await Conversation.updateOne({ _id: conversation._id }, { $addToSet: { deletedFor: req.user._id } });
    return res.status(204).send();
  } catch (error) { return next(error); }
});

router.get('/:id/messages', requireAuth, async (req, res, next) => {
  try {
    const conversation = await getConversationForUser(req.params.id, req.user._id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    const messages = await Message.find({ conversation: conversation._id }).populate('sender').sort({ createdAt: 1 }).limit(200);
    return res.json({ messages: messages.map((message) => publicMessage(message, req.user._id)) });
  } catch (error) { return next(error); }
});

router.post('/:id/messages', requireAuth, async (req, res, next) => {
  try {
    const text = req.body.text?.trim();
    const conversation = await getConversationForUser(req.params.id, req.user._id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    if (!text) return res.status(400).json({ error: 'Message text is required' });
    const message = await Message.create({ conversation: conversation._id, sender: req.user._id, text });
    const recipient = conversation.participants.find((participant) => !participant._id.equals(req.user._id));
    conversation.lastMessage = { text, sender: req.user._id, createdAt: message.createdAt };
    conversation.lastMessageAt = message.createdAt;
    conversation.unreadBy.set(recipient._id.toString(), (conversation.unreadBy.get(recipient._id.toString()) || 0) + 1);
    await conversation.save();
    const payload = publicMessage(await message.populate('sender'), req.user._id);
    req.app.get('io').to(`user:${req.user._id}`).emit('message:new', { conversationId: conversation._id.toString(), message: payload });
    req.app.get('io').to(`user:${recipient._id}`).emit('message:new', { conversationId: conversation._id.toString(), message: { ...payload, mine: false } });
    return res.status(201).json({ message: payload });
  } catch (error) { return next(error); }
});

router.patch('/:id/read', requireAuth, async (req, res, next) => {
  try {
    const conversation = await getConversationForUser(req.params.id, req.user._id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    conversation.unreadBy.set(req.user._id.toString(), 0);
    await conversation.save();
    return res.status(204).send();
  } catch (error) { return next(error); }
});

router.delete('/:conversationId/messages/:messageId', requireAuth, async (req, res, next) => {
  try {
    const conversation = await getConversationForUser(req.params.conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    const message = await Message.findOne({ _id: req.params.messageId, conversation: conversation._id });
    if (!message) return res.status(404).json({ error: 'Message not found' });
    const scope = req.body.scope || 'me';
    if (scope === 'everyone' && message.sender.equals(req.user._id)) message.deletedForEveryone = true;
    else if (!message.deletedFor.some((id) => id.equals(req.user._id))) message.deletedFor.push(req.user._id);
    await message.save();
    const payload = { conversationId: conversation._id.toString(), messageId: message._id.toString(), scope };
    req.app.get('io').to(`conversation:${conversation._id}`).emit('message:deleted', payload);
    return res.status(204).send();
  } catch (error) { return next(error); }
});

export default router;
