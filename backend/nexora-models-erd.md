# NEXORA – قائمة الموديلز والـ ERD

## 1. المستخدمين والحسابات

**User (المستخدم)**
- id، email، passwordHash، firstName، lastName، mobile، avatarUrl، role، membership، emailVerified، phoneVerified، createdAt، updatedAt

**Session (جلسات الدخول)**
- id، userId، deviceName، browser، ipAddress، location، refreshTokenHash، isRevoked، lastActiveAt، createdAt، expiresAt

**UserPreference (تفضيلات المستخدم)**
- id، userId، key، enabled

**NotificationPreference (إعدادات الإشعارات)**
- id، userId، email، sms، push

**PasswordResetToken (توكن استعادة الباسورد)**
- id، userId، tokenHash، expiresAt، usedAt

## 2. العناوين والتوصيل

**Address (العنوان)**
- id، userId، label، recipient، addressLine1، addressLine2، city، region، postalCode، country، instructions، isDefault، createdAt، updatedAt

**DeliveryLocation (موقع التوصيل الحالي)**
- id، userId، addressId، displayText

**DeliveryZone (منطقة التوصيل)**
- id، name، countries، regions، deliveryTime، rate، isActive، companyId

**DeliveryOption (خيار التوصيل)**
- id، code، title، description، fee، isActive

## 3. البائعين والتصنيفات

**Company (شركة البائع)**
- id، ownerId، name، legalName، taxId، contactEmail، phone، address، logoUrl، createdAt

**Category (التصنيف)**
- id، name، slug، vertical، parentId

**Brand (الماركة)**
- id، name، slug

## 4. المنتجات

**Product (المنتج)**
- id، companyId، vertical، name، slug، description، price، originalPrice، stock، badge، categoryId، brandId، ratingAvg، reviewCount، isActive، createdAt، updatedAt

**ProductImage (صور المنتج)**
- id، productId، url، alt، sortOrder

**ProductColor (ألوان المنتج)**
- id، productId، name، hex، stock

**ProductSpec (مواصفات المنتج)**
- id، productId، label، value، sortOrder

**ProductFeature (مميزات المنتج)**
- id، productId، title، value، sortOrder

**PriceTier (شرائح السعر حسب الكمية)**
- id، productId، minQty، price

**Discount (الخصم)**
- id، productId، type، value، startsAt، endsAt، isActive، createdAt

**Review (التقييم)**
- id، productId، userId، rating، title، body، isApproved، createdAt

## 5. الطعام (Food Delivery)

**Restaurant (المطعم)**
- id، companyId، name، cuisine، rating، isOpen

**MenuItem (صنف في المنيو)**
- id، restaurantId، section، name، description، price، imageUrl، isAvailable

## 6. السلة والطلبات

**Cart (السلة)**
- id، userId، updatedAt

**CartItem (عنصر في السلة)**
- id، cartId، productId، colorId، bundleId، quantity

**Order (الطلب)**
- id، orderNumber، userId، addressId، deliveryOptionId، status، subtotal، deliveryFee، discountTotal، tax، total، currency، createdAt، updatedAt

**OrderItem (عنصر في الطلب)**
- id، orderId، productId، nameSnapshot، unitPrice، quantity، lineTotal، colorName

**Payment (الدفع)**
- id، orderId، method، status، providerRef، amount، createdAt

## 7. المحتوى

**Announcement (الإعلانات في الصفحة الرئيسية)**
- id، text، linkUrl، isActive، startsAt، endsAt

---

## مخطط العلاقات (ERD)

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ USER_PREFERENCE : has
    USER ||--o| NOTIFICATION_PREFERENCE : has
    USER ||--o{ PASSWORD_RESET_TOKEN : requests
    USER ||--o{ ADDRESS : saves
    USER ||--o| DELIVERY_LOCATION : has
    USER ||--o| COMPANY : owns
    USER ||--o| CART : has
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes

    COMPANY ||--o{ DELIVERY_ZONE : defines
    COMPANY ||--o{ PRODUCT : sells
    COMPANY ||--o{ RESTAURANT : operates

    CATEGORY ||--o{ CATEGORY : "parent of"
    CATEGORY ||--o{ PRODUCT : groups
    BRAND ||--o{ PRODUCT : brands

    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ PRODUCT_COLOR : has
    PRODUCT ||--o{ PRODUCT_SPEC : has
    PRODUCT ||--o{ PRODUCT_FEATURE : has
    PRODUCT ||--o{ PRICE_TIER : has
    PRODUCT ||--o{ DISCOUNT : has
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT ||--o{ CART_ITEM : added_to
    PRODUCT ||--o{ ORDER_ITEM : ordered_as

    RESTAURANT ||--o{ MENU_ITEM : offers

    CART ||--o{ CART_ITEM : contains

    ADDRESS ||--o{ ORDER : delivered_to
    DELIVERY_OPTION ||--o{ ORDER : chosen_for
    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : paid_by

    USER {
        string id PK
        string email
        string firstName
        string lastName
        string role
    }
    SESSION {
        string id PK
        string userId FK
        datetime expiresAt
    }
    ADDRESS {
        string id PK
        string userId FK
        string city
        string country
    }
    COMPANY {
        string id PK
        string ownerId FK
        string name
    }
    CATEGORY {
        string id PK
        string parentId FK
        string slug
    }
    BRAND {
        string id PK
        string name
    }
    PRODUCT {
        string id PK
        string companyId FK
        string categoryId FK
        string brandId FK
        decimal price
        int stock
    }
    REVIEW {
        string id PK
        string productId FK
        string userId FK
        int rating
    }
    CART {
        string id PK
        string userId FK
    }
    CART_ITEM {
        string id PK
        string cartId FK
        string productId FK
        int quantity
    }
    ORDER {
        string id PK
        string userId FK
        string addressId FK
        string deliveryOptionId FK
        string status
        decimal total
    }
    ORDER_ITEM {
        string id PK
        string orderId FK
        string productId FK
        decimal unitPrice
        int quantity
    }
    PAYMENT {
        string id PK
        string orderId FK
        string method
        string status
    }
    DELIVERY_OPTION {
        string id PK
        string code
        decimal fee
    }
    RESTAURANT {
        string id PK
        string companyId FK
        string name
    }
    MENU_ITEM {
        string id PK
        string restaurantId FK
        decimal price
    }
```

> ملاحظة: الـ ERD بيعرض أهم الأعمدة للجداول الرئيسية بس. الجداول الصغيرة زي PRODUCT_IMAGE و PRODUCT_SPEC و PRICE_TIER موجودة في القائمة فوق بكل أعمدتها.
