import { Request, Response } from 'express';
import { createKhutbahSchema, updateKhutbahSchema } from './khutbah.validation.js';
import { khutbahService } from './khutbah.service.js';

export const getDashboardKhutbahs = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const data = await khutbahService.getDashboardHighlights();
    res.json({ success: true, data });
  } catch (error) {
    console.error('GetDashboardKhutbahs error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getKhutbahArchive = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { date, search, status } = req.query;
    const validStatus =
      status === 'UPCOMING' || status === 'COMPLETED' ? status : undefined;

    const rows = await khutbahService.getArchive({
      date: typeof date === 'string' ? date : undefined,
      search: typeof search === 'string' ? search : undefined,
      status: validStatus,
    });

    res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error('GetKhutbahArchive error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getKhutbahByIdOrDate = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const identifier = String(req.params.identifier);
    const khutbah = await khutbahService.getByIdOrDate(identifier);

    if (!khutbah) {
      res.status(404).json({ success: false, message: 'Khutbah not found' });
      return;
    }

    res.json({ success: true, data: khutbah });
  } catch (error) {
    console.error('GetKhutbahByIdOrDate error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createKhutbah = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = createKhutbahSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await khutbahService.create(parsed.data, req.user?.userId);
    if (result.conflict) {
      res.status(409).json({
        success: false,
        message: 'A Jummah Khutbah entry already exists for this date',
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Jummah Khutbah saved successfully',
      data: result.data,
    });
  } catch (error) {
    console.error('CreateKhutbah error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateKhutbah = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const parsed = updateKhutbahSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const updated = await khutbahService.update(id, parsed.data, req.user?.userId);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Khutbah not found' });
      return;
    }

    res.json({
      success: true,
      message: 'Jummah Khutbah updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('UpdateKhutbah error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteKhutbah = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const deleted = await khutbahService.remove(id);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Khutbah not found' });
      return;
    }

    res.json({ success: true, message: 'Khutbah deleted successfully' });
  } catch (error) {
    console.error('DeleteKhutbah error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};