export type BillCategory = 'recharge' | 'fuel' | 'electricity' | 'water';

export type TemplateStyle = 'modern' | 'classic' | 'thermal';

export type PaymentModeType = 'Cash' | 'Online';

export type TaxMode = 'inclusive' | 'exclusive';

export type GstSplit = 'cgst_sgst' | 'igst';

export interface LineItem {
  id: string;
  description: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
}

export interface ProviderInfo {
  name: string;
  legalName: string;
  tagline: string;
  address: string;
  cityStatePin: string;
  phone: string;
  email: string;
  website: string;
  gstin: string;
  pan: string;
  cin: string;
  stateCode: string;
  accentColor: string;
}

export interface CustomerInfo {
  name: string;
  address: string;
  cityStatePin: string;
  phone: string;
  email: string;
  gstin: string;
  placeOfSupply: string;
  accountLabel: string;
  accountNumber: string;
}

export interface RechargeDetails {
  serviceType: 'Prepaid' | 'Postpaid' | 'Fiber Broadband' | 'DTH';
  validity: string;
  subscriberNumber: string;
  circle: string;
  transactionId: string;
  operatorRef: string;
  billingPeriodFrom: string;
  billingPeriodTo: string;
  taxRate: number;
  taxMode: TaxMode;
  gstSplit: GstSplit;
}

export interface FuelDetails {
  fuelType: string;
  stationCode: string;
  dealerCode: string;
  cstVatNo: string;
  fccId: string;
  vehicleNumber: string;
  vehicleType: string;
  pumpNumber: string;
  nozzleNumber: string;
  attendantName: string;
  density: string;
  ratePerLitre: number;
  volumeLitres: number;
  totalAmount: number;
  lastEdited: 'volume' | 'amount';
  receiptTime: string;
  txnId: string;
  slipMode: 'original' | 'duplicate';
  vatPercentNote: string;
}

export interface ElectricityDetails {
  tariffCategory: string;
  meterNumber: string;
  meterStatus: string;
  sanctionedLoad: string;
  phaseType: string;
  subDivision: string;
  poleNo: string;
  billingMonth: string;
  periodFrom: string;
  periodTo: string;
  readingDate: string;
  previousReading: number;
  currentReading: number;
  multiplyingFactor: number;
  fixedCharges: number;
  wheelingCharges: number;
  facCharges: number;
  electricityDuty: number;
  meterRent: number;
  arrears: number;
  subsidyRebate: number;
  latePaymentFee: number;
  securityDeposit: number;
  supplyVoltage: string;
}

export interface WaterDetails {
  connectionType: string;
  category: string;
  meterNumber: string;
  meterStatus: string;
  pipeSizeMm: string;
  wardZone: string;
  dmaCode: string;
  propertyId: string;
  billingPeriod: string;
  periodFrom: string;
  periodTo: string;
  readingDate: string;
  previousReading: number;
  currentReading: number;
  seweragePercent: number;
  sewerageFixed: number;
  useSeweragePercent: boolean;
  serviceCharge: number;
  meterMaintenance: number;
  arrears: number;
  subsidyRebate: number;
  latePaymentFee: number;
}

export interface PaymentFooterInfo {
  paymentMode: PaymentModeType;
  paymentRef: string;
  paymentDate: string;
  upiId: string;
  showQrCode: boolean;
  showBarcode: boolean;
  notes: string;
  terms: string;
  showAmountInWords: boolean;
}

export interface BillData {
  id: string;
  title: string;
  category: BillCategory;
  templateStyle: TemplateStyle;
  presetId: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currencySymbol: string;
  provider: ProviderInfo;
  customer: CustomerInfo;
  lineItems: LineItem[];
  recharge: RechargeDetails;
  fuel: FuelDetails;
  electricity: ElectricityDetails;
  water: WaterDetails;
  payment: PaymentFooterInfo;
  updatedAt: string;
}

export interface ProviderPreset {
  id: string;
  category: BillCategory;
  label: string;
  shortName: string;
  defaultTemplate: TemplateStyle;
  accentColor: string;
  data: Partial<BillData>;
}

export interface SavedDraft {
  id: string;
  name: string;
  category: BillCategory;
  invoiceNumber: string;
  totalAmount: number;
  updatedAt: string;
  data: BillData;
}
