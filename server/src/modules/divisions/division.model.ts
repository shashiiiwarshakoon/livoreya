import { Schema, model } from 'mongoose';

// Geometry, population and scores are added in the data sprint; the shape stays backward compatible.
const divisionSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    nameSi: { type: String, required: true, trim: true },
    order: { type: Number, required: true },
  },
  { timestamps: true },
);

export const DivisionModel = model('Division', divisionSchema);
