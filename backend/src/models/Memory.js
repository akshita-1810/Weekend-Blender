import mongoose from 'mongoose';

const memorySchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: '',
      trim: true,
    },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'local'],
      required: true,
    },
    caption: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

memorySchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Memory = mongoose.model('Memory', memorySchema);

export default Memory;
