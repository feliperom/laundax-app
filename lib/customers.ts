export const CUSTOMERS_PAGE_SIZE = 20

export interface CustomerListItem {
  id: string
  name: string
  phone: string | null
  email: string | null
  franchise_id: string
  created_at: string
  franchises: { name: string } | null
}
