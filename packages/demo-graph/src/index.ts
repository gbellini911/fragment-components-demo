export { schema, typeDefs, rootValue } from './schema'
export { createDemoClient, schemaLink } from './link'
export {
  checkAliasRules,
  checkPrefixesUnique,
  validateCombined,
  runAllChecks,
  isClean,
  type Component,
  type CheckReport,
} from './combinedCheck'
export {
  QUERY_A_TEXT,
  QUERY_B_TEXT,
  CACHE_FIX_TEXT,
  CACHE_FIX_CONFIG,
  runCacheOverwrite,
  captureConsole,
  cacheSnapshot,
  type CacheOverwriteResult,
} from './cacheDemo'
