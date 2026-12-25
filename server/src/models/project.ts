import mongoose, { Schema, Document } from 'mongoose';

// Every project has 'all'; the rest are added to it.
export const PROJECT_TYPES = ['all', 'featured', 'top'] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export interface ProjectDocument extends Document {
  title: string;
  description: string;
  image: string;
  types?: ProjectType[];
  tags?: string[];
  sourceUrl?: string;
  liveUrl?: string;
}

const ProjectSchema = new Schema<ProjectDocument>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  types: {
    type: [String],
    enum: PROJECT_TYPES,
    default: ['all'],
    // Adds 'all' to whatever list a client sends
    set: (types: ProjectType | ProjectType[] | null) => [...new Set(['all'].concat(types ?? []))],
  },
  tags: { type: [String], default: [] },
  sourceUrl: { type: String },
  liveUrl: { type: String },
});

export default mongoose.model<ProjectDocument>('Project', ProjectSchema); 