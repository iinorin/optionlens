import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AnalysisSnapshotDocument =
  HydratedDocument<AnalysisSnapshot>;

@Schema({ timestamps: true, collection: 'analysis_snapshots' })
export class AnalysisSnapshot {
  @Prop({ required: true, index: true })
  strategyId!: string;

  @Prop({ required: true, index: true })
  userId!: string;

  @Prop({ required: true })
  symbol!: string;

  @Prop({ required: true })
  spot!: number;

  @Prop({ required: true })
  expiry!: Date;

  @Prop({ required: true })
  snapshotTime!: Date;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  analysis!: Record<string, any>;
}

export const AnalysisSnapshotSchema =
  SchemaFactory.createForClass(AnalysisSnapshot);

AnalysisSnapshotSchema.index({
  strategyId: 1,
  createdAt: -1,
});