export enum UserRole {
  CLIENT = 'client',
  CONSULTANT = 'consultant',
  ADMIN = 'admin',
}

export enum ActiveStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLOCKED = 'blocked',
}

export enum Provider {
  APPLE = 'apple',
  GOOGLE = 'google',
  EMAIL = 'email',
}

export enum ConsultantVerificationStatus {
  PENDING = 'pending',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  REFUNDED = 'refunded',
  FAILED = 'failed',
}

export enum DeviceTypes {
  IOS = 'ios',
  ANDROID = 'android',
}

export enum PaymentFor {
  BOOKING = 'booking',
  SUBSCRIPTION = 'subscription',
}

export enum WorkshopStatus {
  UPCOMING = 'upcoming',
  LIVE = 'live',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum DisputeStatus {
  OPEN = 'open',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

export enum NotificationType {
  SYSTEM = 'system',
  BOOKING = 'booking',
  BOOKING_REMINDER = 'booking_reminder',
  CHAT = 'chat',
  PAYMENT = 'payment',
  SUPPORT = 'support',
  REVIEW = 'review',
  DISPUTE_APPROVED = 'dispute_approved',
  DISPUTE_REJECTED = 'dispute_rejected',
  PROMO_CODE = 'promo_code',
}

export enum BookingReminderTime {
  THIRTY_MINUTES = '30-minutes',
  SIX_HOURS = '6-hours',
  TWENTY_FOUR_HOURS = '24-hours',
}

export enum PromoCodeType {
  GENERAL = 'general',
  USER_SPECIFIC = 'user_specific',
}
