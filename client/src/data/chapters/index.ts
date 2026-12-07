import { ChapterData } from '../../types/course';
import { cap1 } from './cap1';
import { cap2 } from './cap2';
import { cap3 } from './cap3';
import { cap4 } from './cap4';
import { cap5 } from './cap5';
import { cap6 } from './cap6';
import { cap7 } from './cap7';
import { cap8 } from './cap8';

export const chapters: ChapterData[] = [
  cap1,
  cap2,
  cap3,
  cap4,
  cap5,
  cap6,
  cap7,
  cap8,
];

export function getChapterById(id: number): ChapterData {
  return chapters.find((ch) => ch.id === id) ?? cap1;
}

export { cap1, cap2, cap3, cap4, cap5, cap6, cap7, cap8 };
