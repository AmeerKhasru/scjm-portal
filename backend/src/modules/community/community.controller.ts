import { Request, Response } from 'express';
import {
  prayerScheduleSchema,
  createEventSchema,
  createNoticeSchema,
} from './community.validation.js';
import { communityService } from './community.service.js';

export const getPrayerSchedule = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const schedule = await communityService.getLatestPrayerSchedule();
    res.json({ success: true, data: schedule });
  } catch (error) {
    console.error('GetPrayerSchedule error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updatePrayerSchedule = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = prayerScheduleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const schedule = await communityService.upsertPrayerSchedule(
      parsed.data,
      req.user?.userId
    );
    res.status(201).json({
      success: true,
      message: 'Prayer schedule updated successfully',
      data: schedule,
    });
  } catch (error) {
    console.error('UpdatePrayerSchedule error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getEvents = async (_req: Request, res: Response): Promise<void> => {
  try {
    const events = await communityService.getUpcomingEvents();
    res.json({ success: true, count: events.length, data: events });
  } catch (error) {
    console.error('GetEvents error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const event = await communityService.createEvent(parsed.data, req.user?.userId);
    res.status(201).json({
      success: true,
      message: 'Mosque event created successfully',
      data: event,
    });
  } catch (error) {
    console.error('CreateEvent error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const deleted = await communityService.deleteEvent(id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Event not found' });
      return;
    }
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('DeleteEvent error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getNotices = async (_req: Request, res: Response): Promise<void> => {
  try {
    const notices = await communityService.getActiveNotices();
    res.json({ success: true, count: notices.length, data: notices });
  } catch (error) {
    console.error('GetNotices error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createNotice = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = createNoticeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const notice = await communityService.createNotice(parsed.data, req.user?.userId);
    res.status(201).json({
      success: true,
      message: 'Notice published successfully',
      data: notice,
    });
  } catch (error) {
    console.error('CreateNotice error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteNotice = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const deleted = await communityService.deleteNotice(id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Notice not found' });
      return;
    }
    res.json({ success: true, message: 'Notice deleted successfully' });
  } catch (error) {
    console.error('DeleteNotice error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};