import { Request, Response } from 'express';
import List from '../models/List';

export const getListsByBoard = async (req: Request, res: Response) => {
  try {
    const lists = await List.find({ boardId: req.params.boardId }).sort({ order: 1 });
    res.status(200).json(lists);
  } catch (e) { res.status(500).json(e); }
};

export const createList = async (req: Request, res: Response) => {
  try {
    const newList = new List(req.body);
    await newList.save();
    res.status(201).json(newList);
  } catch (e) { res.status(500).json(e); }
};