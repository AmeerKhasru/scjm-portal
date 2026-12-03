import { Request, Response } from 'express';
import {
  submitQuestionSchema,
  answerQuestionSchema,
  moderateStatusSchema,
} from './qna.validation.js';
import { qnaService } from './qna.service.js';

export const submitQuestion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = submitQuestionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const question = await qnaService.submitQuestion(parsed.data);
    res.status(201).json({
      success: true,
      message: 'Question submitted successfully. Save your tracking code.',
      data: question,
    });
  } catch (error) {
    console.error('SubmitQuestion error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const trackQuestion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const trackingCode = String(req.params.trackingCode);
    const record = await qnaService.trackByCode(trackingCode);

    if (!record) {
      res.status(404).json({
        success: false,
        message: 'No question found with this tracking code',
      });
      return;
    }

    res.json({ success: true, data: record });
  } catch (error) {
    console.error('TrackQuestion error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getPublishedQnA = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { search } = req.query;
    const list = await qnaService.getPublishedQuestions(
      typeof search === 'string' ? search : undefined
    );

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    console.error('GetPublishedQnA error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getModerationQueue = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.query;
    const validStatus =
      status === 'PENDING' ||
      status === 'ANSWERED' ||
      status === 'PUBLISHED' ||
      status === 'REJECTED'
        ? status
        : undefined;

    const list = await qnaService.getAllForModeration(validStatus);
    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    console.error('GetModerationQueue error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const answerQuestion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const parsed = answerQuestionSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const updated = await qnaService.answerQuestion(
      id,
      parsed.data,
      req.user?.userId
    );
    if (!updated) {
      res.status(404).json({ success: false, message: 'Question not found' });
      return;
    }

    res.json({
      success: true,
      message: 'Answer saved successfully',
      data: updated,
    });
  } catch (error) {
    console.error('AnswerQuestion error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateQuestionStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const parsed = moderateStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const updated = await qnaService.updateStatus(
      id,
      parsed.data.status,
      req.user?.userId
    );
    if (!updated) {
      res.status(404).json({ success: false, message: 'Question not found' });
      return;
    }

    res.json({
      success: true,
      message: `Question marked as ${parsed.data.status}`,
      data: updated,
    });
  } catch (error) {
    console.error('UpdateQuestionStatus error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};