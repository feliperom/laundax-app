export interface WizardAddress {
  id: string
  label: string
  street: string
  number: string
  city: string
}

export interface WizardCustomer {
  id: string
  name: string
  addresses: WizardAddress[]
}

export interface WizardPackage {
  id: string
  name: string
  price_cents: number
}

export interface WizardFranchise {
  id: string
  name: string
}
