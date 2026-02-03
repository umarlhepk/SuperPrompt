
// Add generic getter/setter to StorageManager to support arbitrary keys like quota warnings
import { Storage } from '@plasmohq/storage';

// Add this to the existing StorageManager class via a patch or just use the instance directly?
// Since I can't easily patch the class definition in place cleanly without potentially breaking things if I miss a bracket,
// I will add the methods to the class in the file modification below.
