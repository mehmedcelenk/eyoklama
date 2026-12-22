import type { AttendanceSymbol, ConnectedNotebook, NotebookGroup, NotebookStudent } from '../data/models/types';
import { minuteLeave, toLocalDateStr } from '../data/models/excused';
import { buildHistoryFromNotebookGroups, formatSessionHeaderTitle } from '../features/classes/matrix-history-bridge';

const names = ['İpek', 'Yağız', 'Şeyma', 'Ömer', 'Tuğçe', 'Çınar', 'Gökçe', 'Uğur', 'Çağla', 'Işıl', 'Yiğit', 'Ayşe'];
const surnames = ['Örnek', 'Güneş', 'Üçışık', 'Dağlı', 'Şahin', 'Ağaç', 'Özçelik', 'Işık', 'Yalçın', 'Kılıç', 'Şen', 'Çelik'];
const schoolLessons = ['Matematik 1', 'Türk Dili ve Edebiyatı Joker', 'Coğrafya Joker', 'Yabancı Dil Joker'];
const courseLessons = ['Usulü Hadis', 'Kudûrî', 'Tefsir', 'Meal', 'Tufe', "Kur'an"];
const lessons = [...schoolLessons, ...courseLessons];
const teachers = ['Şule Hoca', 'Çağrı Hoca', 'İlker Hoca'];

function makeStudent(number: number, index: number, size: number): NotebookStudent {
  const fullName = number === 1
    ? 'Muhammed Şükrü Abdurrahman Çakıroğulları'
    : names[(number + Math.floor(number / names.length)) % names.length] + ' ' + surnames[Math.floor(number / names.length)];
  return { studentNo: String(1001 + number), fullName, status: index === size - 1 ? 'pasif' : 'aktif' };
}

function mark(index: number, ago: number, date: Date, lesson: number): AttendanceSymbol {
  if (index === 0) return '+';
  if (index === 1) return ago < 4 ? '-' : '+';
  if (index === 2) return date.getDay() === 2 ? '-' : '+';
  if (index === 3 && ago % 10 === 0) return 'i';
  if (index === 4 && ago % 5 === 0) return lesson === 0 ? 'i' : '+';
  const value = index * 13 + ago * 7 + lesson * 5;
  if (value % 17 === 0) return 'i';
  return value % 11 === 0 ? '-' : '+';
}

function makeGroup(id: number, size: number, start: number, today: Date, name = 'Sınıf ' + id, courses = schoolLessons): NotebookGroup {
  const students = Array.from({ length: size }, (_, index) => makeStudent(start + index, index, size));
  const sessionHeaders: string[] = [];
  const sessionColumns: Record<string, AttendanceSymbol>[] = [];
  for (let ago = 29; ago >= 0; ago--) {
    const date = new Date(today);
    date.setDate(today.getDate() - ago);
    if (id > 1 && id <= 6 && ago && date.getDay() === 0) continue;
    const count = ago % 3 === 0 ? 2 : 1;
    for (let lesson = 0; lesson < count; lesson++) {
      date.setHours(9 + lesson * 2, 15, 0, 0);
      sessionHeaders.push(formatSessionHeaderTitle(date, courses[(id + ago + lesson) % courses.length]));
      const column: Record<string, AttendanceSymbol> = {};
      students.forEach((student, index) => {
        if (student.status === 'pasif' && ago < 12) return;
        column[student.studentNo] = mark(index, ago, date, lesson);
      });
      sessionColumns.push(column);
    }
  }
  return { yoklamaId: 'sample-' + id, name, sheetId: id, students, sessionHeaders, sessionColumns };
}

export function makeDemoBook(today = new Date()) {
  const large = makeGroup(1, 12, 0, today);
  const groups = [large, ...Array.from({ length: 5 }, (_, index) => makeGroup(index + 2, 12, (index + 1) * 12, today))];
  for (const [index, name] of ['2-A', '2-B', '2-C'].entries()) {
    groups.push(makeGroup(index + 7, 12, 72 + index * 12, today, name, courseLessons));
  }
  const { lists, records, sessionDetailsCache } = buildHistoryFromNotebookGroups(groups);
  for (const record of records) {
    record.takenByName = teachers[lessons.indexOf(record.courseName || '') % teachers.length]!;
  }
  const name = 'Demo · İBKK eYoklama';
  const daily = large.students[3]!;
  const short = large.students[4]!;
  const shortLesson = records.find(record => record.listId === large.yoklamaId
    && record.entries?.some(entry => entry.studentId === short.studentNo && entry.status === 'excused'));
  const shortStart = shortLesson ? Date.parse(shortLesson.takenAt) - 15 * 60000 : today.getTime();
  const book: ConnectedNotebook = {
    fileId: 'local-report-sample', name, ownedByMe: true, canEdit: true,
    meta: {
      notebookName: name, version: 4, sortMode: 'kaynak_sira', courseTags: lessons,
      createdAt: records.at(-1)!.takenAt,
      excusedSchedules: [
        { studentNo: daily.studentNo, fullName: daily.fullName, groupId: large.yoklamaId, dates: [toLocalDateStr(today)] },
        { studentNo: short.studentNo, fullName: short.fullName, groupId: large.yoklamaId, dates: [], ...minuteLeave(45, shortStart) }
      ]
    }
  };
  return {
    session: { isAuthenticated: true, displayName: 'Demo Öğretmen' },
    classes: { notebooks: [book], activeNotebookId: book.fileId, groups, lists },
    history: { records, sessionDetailsCache }
  };
}
