import { queryAll, queryOne, runSql, runModify } from '../database';
import { Experiment, ExperimentResults } from '../types';

export class ExperimentService {
  createExperiment(data: Partial<Experiment>): Experiment {
    const id = runSql(
      `INSERT INTO experiments (name, description, status, variant_a_name, variant_b_name, traffic_split, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name!,
        data.description || null,
        data.status || 'draft',
        data.variant_a_name || 'Control',
        data.variant_b_name || 'Variant B',
        data.traffic_split ?? 0.5,
        data.start_date || null,
        data.end_date || null,
      ]
    );
    return this.getExperiment(id)!;
  }

  getExperiment(id: number): Experiment | undefined {
    return queryOne<Experiment>('SELECT * FROM experiments WHERE id = ?', [id]);
  }

  listExperiments(): Experiment[] {
    return queryAll<Experiment>('SELECT * FROM experiments ORDER BY created_at DESC');
  }

  updateExperiment(id: number, data: Partial<Experiment>): Experiment | undefined {
    const existing = this.getExperiment(id);
    if (!existing) return undefined;

    runModify(
      `UPDATE experiments SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        status = COALESCE(?, status),
        variant_a_name = COALESCE(?, variant_a_name),
        variant_b_name = COALESCE(?, variant_b_name),
        traffic_split = COALESCE(?, traffic_split),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        data.name || null,
        data.description || null,
        data.status || null,
        data.variant_a_name || null,
        data.variant_b_name || null,
        data.traffic_split ?? null,
        data.start_date || null,
        data.end_date || null,
        id,
      ]
    );
    return this.getExperiment(id);
  }

  recordImpression(id: number, variant: 'a' | 'b'): Experiment | undefined {
    const column = variant === 'a' ? 'variant_a_impressions' : 'variant_b_impressions';
    const changes = runModify(
      `UPDATE experiments SET ${column} = ${column} + 1, updated_at = datetime('now') WHERE id = ?`,
      [id]
    );
    if (changes === 0) return undefined;
    return this.getExperiment(id);
  }

  recordConversion(id: number, variant: 'a' | 'b'): Experiment | undefined {
    const column = variant === 'a' ? 'variant_a_conversions' : 'variant_b_conversions';
    const changes = runModify(
      `UPDATE experiments SET ${column} = ${column} + 1, updated_at = datetime('now') WHERE id = ?`,
      [id]
    );
    if (changes === 0) return undefined;
    return this.getExperiment(id);
  }

  getResults(id: number): ExperimentResults | undefined {
    const experiment = this.getExperiment(id);
    if (!experiment) return undefined;

    const rateA = experiment.variant_a_impressions > 0
      ? experiment.variant_a_conversions / experiment.variant_a_impressions
      : 0;
    const rateB = experiment.variant_b_impressions > 0
      ? experiment.variant_b_conversions / experiment.variant_b_impressions
      : 0;

    const lift = rateA > 0 ? ((rateB - rateA) / rateA) * 100 : 0;

    // Z-test for two proportions
    const nA = experiment.variant_a_impressions;
    const nB = experiment.variant_b_impressions;
    let zScore = 0;
    let pValue = 1;

    if (nA > 0 && nB > 0) {
      const pPooled = (experiment.variant_a_conversions + experiment.variant_b_conversions) / (nA + nB);
      const se = Math.sqrt(pPooled * (1 - pPooled) * (1 / nA + 1 / nB));
      if (se > 0) {
        zScore = (rateB - rateA) / se;
        pValue = 2 * (1 - normalCDF(Math.abs(zScore)));
      }
    }

    return {
      experiment,
      variant_a_rate: rateA,
      variant_b_rate: rateB,
      lift,
      z_score: zScore,
      p_value: pValue,
      significant: pValue < 0.05,
    };
  }
}

function normalCDF(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}
