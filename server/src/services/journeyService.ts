import { queryAll, queryOne, runSql, runModify } from '../database';
import { Journey, JourneyStepMetric, FunnelStep } from '../types';

export class JourneyService {
  createJourney(data: Partial<Journey>): Journey {
    const id = runSql(
      `INSERT INTO journeys (name, description, steps, total_users, conversion_rate, avg_duration_seconds)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.name!,
        data.description || null,
        data.steps || '[]',
        data.total_users || 0,
        data.conversion_rate || 0,
        data.avg_duration_seconds || 0,
      ]
    );
    return this.getJourney(id)!;
  }

  getJourney(id: number): (Journey & { step_metrics?: JourneyStepMetric[] }) | undefined {
    const journey = queryOne<Journey>('SELECT * FROM journeys WHERE id = ?', [id]);
    if (!journey) return undefined;

    const stepMetrics = queryAll<JourneyStepMetric>(
      'SELECT * FROM journey_step_metrics WHERE journey_id = ? ORDER BY step_index ASC',
      [id]
    );

    return { ...journey, step_metrics: stepMetrics };
  }

  listJourneys(): Journey[] {
    return queryAll<Journey>('SELECT * FROM journeys ORDER BY created_at DESC');
  }

  updateStepMetrics(
    journeyId: number,
    stepIndex: number,
    data: Partial<JourneyStepMetric>
  ): JourneyStepMetric | undefined {
    const existing = queryOne<JourneyStepMetric>(
      'SELECT * FROM journey_step_metrics WHERE journey_id = ? AND step_index = ?',
      [journeyId, stepIndex]
    );

    if (existing) {
      runModify(
        `UPDATE journey_step_metrics SET
          users_entered = COALESCE(?, users_entered),
          users_completed = COALESCE(?, users_completed),
          drop_off_rate = COALESCE(?, drop_off_rate),
          avg_time_seconds = COALESCE(?, avg_time_seconds)
         WHERE journey_id = ? AND step_index = ?`,
        [
          data.users_entered ?? null,
          data.users_completed ?? null,
          data.drop_off_rate ?? null,
          data.avg_time_seconds ?? null,
          journeyId,
          stepIndex,
        ]
      );
    } else {
      runSql(
        `INSERT INTO journey_step_metrics (journey_id, step_index, step_name, users_entered, users_completed, drop_off_rate, avg_time_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          journeyId,
          stepIndex,
          data.step_name || `Step ${stepIndex}`,
          data.users_entered || 0,
          data.users_completed || 0,
          data.drop_off_rate || 0,
          data.avg_time_seconds || 0,
        ]
      );
    }

    return queryOne<JourneyStepMetric>(
      'SELECT * FROM journey_step_metrics WHERE journey_id = ? AND step_index = ?',
      [journeyId, stepIndex]
    );
  }

  getJourneyFunnel(id: number): FunnelStep[] {
    return queryAll<FunnelStep>(
      'SELECT step_name, users_entered, users_completed, drop_off_rate, avg_time_seconds FROM journey_step_metrics WHERE journey_id = ? ORDER BY step_index ASC',
      [id]
    );
  }

  createStepMetric(data: JourneyStepMetric): JourneyStepMetric {
    const id = runSql(
      `INSERT INTO journey_step_metrics (journey_id, step_index, step_name, users_entered, users_completed, drop_off_rate, avg_time_seconds)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.journey_id,
        data.step_index,
        data.step_name,
        data.users_entered,
        data.users_completed,
        data.drop_off_rate,
        data.avg_time_seconds,
      ]
    );
    return { ...data, id };
  }
}
