export interface ClassLevelStats {
  educationLevel: string;
  totalStudents: number;
  totalCases: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
}

type RawClassRow = {
  educationLevel?: string;
  education_level?: string;
  className?: string;
  class_name?: string;
  totalStudents?: number;
  total_students?: number;
  totalCases?: number;
  total_cases?: number;
  highRisk?: number;
  high_risk?: number;
  mediumRisk?: number;
  medium_risk?: number;
  lowRisk?: number;
  low_risk?: number;
};

function extractNivel(value: string): 'Gimnaziu' | 'Liceu' | null {
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (v === 'gimnaziu' || v.includes('gimnaz')) return 'Gimnaziu';
  if (v === 'liceu' || v.includes('lice')) return 'Liceu';
  if (/^[5-8]/.test(v)) return 'Gimnaziu';
  if (/^(9|10|11|12)/.test(v)) return 'Liceu';
  return null;
}

function num(row: RawClassRow, camel: keyof RawClassRow, snake: keyof RawClassRow): number {
  const val = row[camel] ?? row[snake];
  return typeof val === 'number' ? val : parseInt(String(val ?? 0), 10) || 0;
}

export function normalizeClassStats(raw: RawClassRow[]): ClassLevelStats[] {
  const buckets: Record<'Gimnaziu' | 'Liceu', ClassLevelStats> = {
    Gimnaziu: {
      educationLevel: 'gimnaziu',
      totalStudents: 0,
      totalCases: 0,
      highRisk: 0,
      mediumRisk: 0,
      lowRisk: 0,
    },
    Liceu: {
      educationLevel: 'liceu',
      totalStudents: 0,
      totalCases: 0,
      highRisk: 0,
      mediumRisk: 0,
      lowRisk: 0,
    },
  };

  for (const row of raw) {
    const label =
      row.educationLevel ||
      row.education_level ||
      row.className ||
      row.class_name ||
      '';
    const nivel = extractNivel(label);
    if (!nivel) continue;

    const bucket = buckets[nivel];
    bucket.totalStudents += num(row, 'totalStudents', 'total_students');
    bucket.totalCases += num(row, 'totalCases', 'total_cases');
    bucket.highRisk += num(row, 'highRisk', 'high_risk');
    bucket.mediumRisk += num(row, 'mediumRisk', 'medium_risk');
    bucket.lowRisk += num(row, 'lowRisk', 'low_risk');
  }

  return [buckets.Gimnaziu, buckets.Liceu].filter((row) => row.totalCases > 0);
}
