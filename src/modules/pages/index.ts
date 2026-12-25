export { createPages, type Pages } from './application/pages'
export type { Page, PagesRepo } from './application/ports'
export {
  pageInput,
  pageSummary,
  pageTemplates,
  parseBody,
  parseInline,
  type Block,
  type PageInput,
  type Run,
} from './domain/pages'
