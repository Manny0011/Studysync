const TimetableSlot = require('../models/TimetableSlot.model');
const TimetableTick = require('../models/TimetableTick.model');

// GET /api/v1/timetable/slots
const getSlots = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const slots = await TimetableSlot.find({
      userId: req.user._id,
      $or: [
        { isFixed: true },
        { isFixed: false, forDate: { $gte: today, $lt: tomorrow } }
      ]
    }).sort({ order: 1, startTime: 1 });

    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/timetable/slots
const createSlot = async (req, res) => {
  try {
    const { startTime, endTime, label, order, isFixed, forDate } = req.body;
    const slot = await TimetableSlot.create({
      userId: req.user._id,
      startTime,
      endTime,
      label,
      order: order || 0,
      isFixed: isFixed !== false,
      forDate: forDate ? new Date(forDate) : null,
    });
    res.status(201).json(slot);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/v1/timetable/slots/:id
const updateSlot = async (req, res) => {
  try {
    const slot = await TimetableSlot.findOne({ _id: req.params.id, userId: req.user._id });
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    const { startTime, endTime, label, order } = req.body;
    if (startTime) slot.startTime = startTime;
    if (endTime) slot.endTime = endTime;
    if (label) slot.label = label;
    if (order !== undefined) slot.order = order;

    await slot.save();
    res.json(slot);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/v1/timetable/slots/:id
const deleteSlot = async (req, res) => {
  try {
    const slot = await TimetableSlot.findOne({ _id: req.params.id, userId: req.user._id });
    if (!slot) return res.status(404).json({ message: 'Slot not found' });
    await slot.deleteOne();
    await TimetableTick.deleteMany({ slotId: req.params.id });
    res.json({ message: 'Slot deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/timetable/ticks?date=
const getTicks = async (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    date.setHours(0, 0, 0, 0);
    const next = new Date(date);
    next.setDate(next.getDate() + 1);

    const ticks = await TimetableTick.find({
      userId: req.user._id,
      date: { $gte: date, $lt: next },
    });
    res.json(ticks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/timetable/ticks
const toggleTick = async (req, res) => {
  try {
    const { slotId, date, ticked } = req.body;
    const tickDate = new Date(date);
    tickDate.setHours(0, 0, 0, 0);

    const tick = await TimetableTick.findOneAndUpdate(
      { userId: req.user._id, slotId, date: tickDate },
      { ticked },
      { upsert: true, new: true }
    );
    res.json(tick);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/timetable/friend?date=
const getFriendTicks = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json({ slots: [], ticks: [] });

    const date = req.query.date ? new Date(req.query.date) : new Date();
    date.setHours(0, 0, 0, 0);
    const next = new Date(date);
    next.setDate(next.getDate() + 1);

    const slots = await TimetableSlot.find({ userId: req.user.friendId, isFixed: true }).sort({ order: 1 });
    const ticks = await TimetableTick.find({
      userId: req.user.friendId,
      date: { $gte: date, $lt: next },
    });

    res.json({ slots, ticks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/timetable/week?date=
const getWeekTicks = async (req, res) => {
  try {
    const baseDate = req.query.date ? new Date(req.query.date) : new Date();
    const monday = new Date(baseDate);
    const day = monday.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    monday.setDate(monday.getDate() + diff);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 7);

    const slots = await TimetableSlot.find({ userId: req.user._id, isFixed: true }).sort({ order: 1 });
    const ticks = await TimetableTick.find({
      userId: req.user._id,
      date: { $gte: monday, $lt: sunday },
    });

    res.json({ slots, ticks, weekStart: monday });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/timetable/month?year=YYYY&month=MM (1-indexed)
const getMonthTicks = async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || (now.getMonth() + 1);

    const start = new Date(year, month - 1, 1);
    const end   = new Date(year, month, 1); // exclusive

    const slots = await TimetableSlot.find({ userId: req.user._id, isFixed: true }).sort({ order: 1 });
    const ticks = await TimetableTick.find({
      userId: req.user._id,
      date: { $gte: start, $lt: end },
    });

    // Build summary: { 'YYYY-MM-DD': { done, total } }
    const totalSlots = slots.length;
    const summary = {};
    const daysInMonth = new Date(year, month, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayTicks = ticks.filter(t => t.date && t.date.toISOString().startsWith(dateStr) && t.ticked);
      summary[dateStr] = { done: dayTicks.length, total: totalSlots };
    }

    res.json({ year, month, daysInMonth, summary, slots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/timetable/month/friend?year=YYYY&month=MM
const getFriendMonthTicks = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json({ year: 0, month: 0, daysInMonth: 0, summary: {}, slots: [] });

    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || (now.getMonth() + 1);

    const start = new Date(year, month - 1, 1);
    const end   = new Date(year, month, 1);

    const slots = await TimetableSlot.find({ userId: req.user.friendId, isFixed: true }).sort({ order: 1 });
    const ticks = await TimetableTick.find({
      userId: req.user.friendId,
      date: { $gte: start, $lt: end },
    });

    const totalSlots = slots.length;
    const summary = {};
    const daysInMonth = new Date(year, month, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayTicks = ticks.filter(t => t.date && t.date.toISOString().startsWith(dateStr) && t.ticked);
      summary[dateStr] = { done: dayTicks.length, total: totalSlots };
    }

    res.json({ year, month, daysInMonth, summary, slots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSlots, createSlot, updateSlot, deleteSlot, getTicks, toggleTick, getFriendTicks, getWeekTicks, getMonthTicks, getFriendMonthTicks };
