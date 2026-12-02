import { Request, Response } from 'express';
import {
  createCampaignSchema,
  updateCampaignStatusSchema,
  joinCampaignSchema,
  checkinParticipantSchema,
} from './campaign.validation.js';
import { campaignService } from './campaign.service.js';

export const getCampaigns = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.query;
    const validStatus =
      status === 'UPCOMING' || status === 'ACTIVE' || status === 'COMPLETED'
        ? status
        : undefined;

    const campaigns = await campaignService.getAllCampaigns(validStatus);
    res.json({ success: true, count: campaigns.length, data: campaigns });
  } catch (error) {
    console.error('GetCampaigns error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getCampaignById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const details = await campaignService.getCampaignDetails(id);

    if (!details) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }

    res.json({ success: true, data: details });
  } catch (error) {
    console.error('GetCampaignById error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createCampaign = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = createCampaignSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const campaign = await campaignService.createCampaign(
      parsed.data,
      req.user?.userId
    );
    res.status(201).json({
      success: true,
      message: 'Namaz campaign created successfully',
      data: campaign,
    });
  } catch (error) {
    console.error('CreateCampaign error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateCampaign = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const parsed = updateCampaignStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const updated = await campaignService.updateCampaign(id, parsed.data);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }

    res.json({
      success: true,
      message: 'Campaign updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('UpdateCampaign error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const joinCampaign = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const parsed = joinCampaignSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await campaignService.joinCampaign(id, parsed.data);
    if (result.error === 'NOT_FOUND') {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    if (result.error === 'COMPLETED') {
      res
        .status(400)
        .json({ success: false, message: 'This campaign has already ended' });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Joined campaign successfully',
      data: result.data,
    });
  } catch (error) {
    console.error('JoinCampaign error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const checkinParticipant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const participantId = String(req.params.participantId);
    const parsed = checkinParticipantSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await campaignService.markDailyCheckin(
      participantId,
      parsed.data.checkin_date,
      req.user?.userId
    );

    if (result.error === 'PARTICIPANT_NOT_FOUND') {
      res.status(404).json({ success: false, message: 'Participant not found' });
      return;
    }

    if (result.error === 'ALREADY_CHECKED_IN') {
      res.status(409).json({
        success: false,
        message: 'Participant already checked in for this date',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Attendance checked in successfully',
      data: result.data,
    });
  } catch (error) {
    console.error('CheckinParticipant error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};