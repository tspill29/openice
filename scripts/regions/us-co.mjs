// Colorado. The records themselves are in scripts/records-co.mjs, which was
// written before the seed handled more than one region; this file is the
// descriptor the generic builder wants.
import { records, pending } from '../records-co.mjs';

export const region = {
  file: 'us-co',
  region: 'CO',
  country: 'US',
  timezone: 'America/Denver',
  records,
  pending,
};
