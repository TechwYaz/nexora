package com.eraasoft.revision.config;

import com.eraasoft.revision.model.*;
import com.eraasoft.revision.repo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepo userRepo;
    private final CompanyRepo companyRepo;
    private final CategoryRepo categoryRepo;
    private final BrandRepo brandRepo;
    private final ProductRepo productRepo;
    private final ReviewRepo reviewRepo;
    private final RestaurantRepo restaurantRepo;
    private final DeliveryOptionRepo deliveryOptionRepo;
    private final DeliveryZoneRepo deliveryZoneRepo;
    private final AnnouncementRepo announcementRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (categoryRepo.count() > 0 || productRepo.count() > 0) {
            return;
        }

        User seller = userRepo.findByEmail("seller@nexora.test").orElseGet(() -> {
            User u = new User();
            u.setEmail("seller@nexora.test");
            u.setPasswordHash(passwordEncoder.encode("Password123!"));
            u.setFirstName("Nexora");
            u.setLastName("Partner");
            u.setMobile("+201000000001");
            u.setRole(UserRole.SELLER);
            u.setMembership(Membership.PREMIUM);
            u.setEmailVerified(true);
            u.setPhoneVerified(true);
            u.setCreatedAt(LocalDateTime.now());
            return userRepo.save(u);
        });

        Company company = new Company();
        company.setOwner(seller);
        company.setName("Nexora Store");
        company.setLegalName("Nexora Marketplace LLC");
        company.setTaxId("EG-TAX-1029");
        company.setContactEmail("seller@nexora.test");
        company.setPhone("+20 3 123 4567");
        company.setAddress("Smouha, Alexandria");
        company.setCreatedAt(LocalDateTime.now());
        company = companyRepo.save(company);

        if (deliveryZoneRepo.count() == 0) {
            deliveryZoneRepo.saveAll(List.of(
                    zone(company, "Alexandria", "Same day", "35", true),
                    zone(company, "Cairo & Giza", "1–2 days", "65", true),
                    zone(company, "Delta", "2–3 days", "75", true),
                    zone(company, "Upper Egypt", "3–4 days", "95", false)
            ));
        }

        if (deliveryOptionRepo.count() == 0) {
            DeliveryOption std = new DeliveryOption();
            std.setCode("standard");
            std.setTitle("Standard delivery");
            std.setDescription("2–3 business days");
            std.setFee(BigDecimal.ZERO);
            std.setIsActive(true);
            DeliveryOption exp = new DeliveryOption();
            exp.setCode("express");
            exp.setTitle("Express delivery");
            exp.setDescription("Tomorrow · 9 AM–6 PM");
            exp.setFee(new BigDecimal("120"));
            exp.setIsActive(true);
            deliveryOptionRepo.saveAll(List.of(std, exp));
        }

        if (announcementRepo.count() == 0) {
            Announcement ann = new Announcement();
            ann.setText("20% OFF sitewide · Free delivery on your first EGP 1,750+ order");
            ann.setLinkUrl("/products");
            ann.setIsActive(true);
            announcementRepo.save(ann);
        }

        Category audio = cat("Headphones & audio", "headphones-audio", Vertical.RETAIL);
        Category watches = cat("Smartwatches", "smartwatches", Vertical.RETAIL);
        Category accessories = cat("Accessories", "accessories", Vertical.RETAIL);
        Category computing = cat("Computing", "computing", Vertical.RETAIL);
        Category fruitVeg = cat("Fruit & veg", "fruit-veg", Vertical.GROCERY);
        Category bakery = cat("Bakery", "bakery", Vertical.GROCERY);
        Category dairy = cat("Dairy & eggs", "dairy-eggs", Vertical.GROCERY);

        Brand soundcore = brand("Soundcore", "soundcore");
        Brand jbl = brand("JBL", "jbl");
        Brand amazfit = brand("Amazfit", "amazfit");
        Brand anker = brand("Anker", "anker");
        Brand logitech = brand("Logitech", "logitech");
        Brand nexoraFresh = brand("Nexora Fresh", "nexora-fresh");

        Product q45 = retailProduct(company, audio, soundcore, "Soundcore Space Q45", "soundcore-space-q45",
                "Wireless noise-canceling headphones with 50-hour battery and Hi-Res audio.",
                new BigDecimal("5000"), new BigDecimal("6250"), 24, "−20%", new BigDecimal("4.8"), 1240,
                "/assets/product-listing/dbce1.png",
                List.of(new String[]{"Midnight Black", "#152536"}, new String[]{"Cloud Sand", "#e5dfd5"}),
                List.of(new String[]{"Battery", "50 hrs"}, new String[]{"ANC", "Adaptive"}, new String[]{"Bluetooth", "5.3"}, new String[]{"Charging", "USB-C"}),
                List.of(new String[]{"Driver", "40mm silk-diaphragm"}, new String[]{"Weight", "292 g"}, new String[]{"Multipoint", "2 devices"}));

        retailProduct(company, audio, soundcore, "Soundcore Liberty 4 NC", "soundcore-liberty-4-nc",
                "Adaptive ANC earbuds · 50-hour total playtime with case.",
                new BigDecimal("4000"), new BigDecimal("5000"), 32, "−20%", new BigDecimal("4.7"), 862,
                "/assets/product-listing/12270.png",
                List.of(new String[]{"Velvet Black", "#152536"}, new String[]{"Ice White", "#f5f6f8"}),
                List.of(new String[]{"Noise Reduction", "98.5%"}, new String[]{"Playtime", "50 hrs"}),
                List.of(new String[]{"Water Resistance", "IPX4"}, new String[]{"Codec", "LDAC"}));

        retailProduct(company, audio, jbl, "JBL Flip 6 Speaker", "jbl-flip-6",
                "Waterproof IP67 portable Bluetooth speaker with bold Original Pro Sound.",
                new BigDecimal("4498"), new BigDecimal("5622"), 18, "BEST SELLER", new BigDecimal("4.8"), 2100,
                "/assets/product-listing/3eee5.png",
                List.of(new String[]{"Midnight", "#152536"}, new String[]{"Coral", "#e95c25"}),
                List.of(new String[]{"Playtime", "12 hrs"}, new String[]{"Rating", "IP67"}),
                List.of(new String[]{"Output", "30W RMS"}, new String[]{"Bluetooth", "5.1"}));

        retailProduct(company, watches, amazfit, "Amazfit Active 2", "amazfit-active-2",
                "GPS smartwatch with AMOLED display and 10-day battery life.",
                new BigDecimal("5000"), null, 15, "NEW ARRIVAL", new BigDecimal("4.6"), 384,
                "/assets/product-listing/f0824.png",
                List.<String[]>of(new String[]{"Slate", "#4b5563"}),
                List.of(new String[]{"Battery", "10 days"}, new String[]{"GPS", "Dual-band"}),
                List.of(new String[]{"Display", "1.75\" AMOLED"}, new String[]{"Water Resistance", "5 ATM"}));

        retailProduct(company, accessories, anker, "Anker Nano 65W Charger", "anker-nano-65w",
                "GaN II USB-C fast charger · 3 ports for laptop, tablet, and phone.",
                new BigDecimal("2000"), new BigDecimal("2500"), 60, "−20%", new BigDecimal("4.8"), 940,
                "/assets/product-listing/11ca8.png",
                List.<String[]>of(new String[]{"Matte Black", "#152536"}),
                List.of(new String[]{"Power", "65W GaN"}, new String[]{"Ports", "2× USB-C, 1× USB-A"}),
                List.of(new String[]{"Dimensions", "38 × 29 × 66 mm"}, new String[]{"Safety", "ActiveShield 2.0"}));

        retailProduct(company, computing, logitech, "Logitech Pebble Keys 2", "logitech-pebble-keys-2",
                "Slim multi-device wireless keyboard with quiet laptop-like typing.",
                new BigDecimal("2000"), null, 28, "TOP RATED", new BigDecimal("4.7"), 512,
                "/assets/product-listing/50561.png",
                List.of(new String[]{"Oat", "#e5dfd5"}, new String[]{"Graphite", "#2b303a"}),
                List.of(new String[]{"Connectivity", "3 devices"}, new String[]{"Battery", "36 months"}),
                List.of(new String[]{"Layout", "Compact US"}, new String[]{"Weight", "415 g"}));

        Review rev = new Review();
        rev.setProduct(q45);
        rev.setUser(seller);
        rev.setRating(5);
        rev.setTitle("Quiet comfort for daily commutes");
        rev.setBody("Blocks out city traffic cleanly and the battery easily lasts a full work week.");
        rev.setIsApproved(true);
        rev.setCreatedAt(LocalDateTime.now());
        reviewRepo.save(rev);

        // Grocery products
        groceryProduct(company, fruitVeg, nexoraFresh, "Organic Hass Avocados", "organic-hass-avocados",
                "Perfectly ripe · Pack of 3", new BigDecimal("250"), new BigDecimal("325"), 40, "ORGANIC",
                new BigDecimal("4.8"), 268, "/img/60a7a1ea925e82d57a960fda2cd63f34b45be6fb.webp");
        groceryProduct(company, fruitVeg, nexoraFresh, "Sweet Strawberries", "sweet-strawberries",
                "Farm fresh · 450 g", new BigDecimal("200"), new BigDecimal("275"), 35, "FARM FRESH",
                new BigDecimal("4.9"), 412, "/img/88be96ac97798e4f5d06bfe4db5942496b6ee038.webp");
        groceryProduct(company, fruitVeg, nexoraFresh, "Vine-Ripened Tomatoes", "vine-ripened-tomatoes",
                "Locally grown · 450 g", new BigDecimal("150"), null, 50, "LOCAL PICK",
                new BigDecimal("4.7"), 192, "/img/4cab5ea225070dd9cb72a3bb266ecc94d0f28639.webp");
        groceryProduct(company, bakery, nexoraFresh, "Artisan Sourdough Loaf", "artisan-sourdough-loaf",
                "Baked today · 650 g", new BigDecimal("275"), null, 20, "BAKED TODAY",
                new BigDecimal("4.9"), 183, "/img/55fffe42e5ead2983b3607ff44a4fe0423a1fb64.webp");
        groceryProduct(company, dairy, nexoraFresh, "Free-Range Brown Eggs", "free-range-brown-eggs",
                "Pasture raised · Dozen", new BigDecimal("240"), null, 45, "FARM FRESH",
                new BigDecimal("4.8"), 324, "/img/fbd2a1c4c8e5586cc32337f0d7c1b7731f8e55ee.webp");

        // Restaurant + menu items backed by FOOD products
        Restaurant restaurant = new Restaurant();
        restaurant.setCompany(company);
        restaurant.setName("Green Table Bistro");
        restaurant.setCuisine("Healthy bowls · Salads · Alexandria");
        restaurant.setRating(new BigDecimal("4.8"));
        restaurant.setIsOpen(true);

        Product harvestProd = foodProduct(company, "Harvest Grain Bowl", "food-harvest-grain-bowl",
                "Roasted chickpeas, sweet potato, avocado, brown rice & lemon tahini.", new BigDecimal("625"),
                "/img/45b460c92a08bf35ab8250321ebd779d0fe0713e.webp");
        Product medProd = foodProduct(company, "Mediterranean Bowl", "food-mediterranean-bowl",
                "Crispy falafel, hummus, cucumber, quinoa, pickled onion & herb dressing.", new BigDecimal("575"),
                "/img/43f47748a7ad2cea1f5d874bff9e48419fc226a2.webp");
        Product kaleProd = foodProduct(company, "Kale Chicken Caesar", "food-kale-chicken-caesar",
                "Grilled chicken, baby kale, parmesan, sourdough croutons & Caesar dressing.", new BigDecimal("598"),
                "/img/64f5a1457bba71f96f04636c71180ad05a0ee9a1.webp");
        Product hummusProd = foodProduct(company, "Hummus & Warm Pita", "food-hummus-warm-pita",
                "Creamy chickpea hummus, extra virgin olive oil and warm whole-wheat pita.", new BigDecimal("225"),
                "/img/94db5d494b3f319c41aed9bad32a7577f04fe8d5.webp");
        Product lemonadeProd = foodProduct(company, "House Lemonade", "food-house-lemonade",
                "Fresh lemon, a touch of honey and filtered water. Served chilled.", new BigDecimal("175"),
                "/img/dbc162dabffc8d2b4fe505663e3e106bb1c66172.webp");

        restaurant.setMenuItems(List.of(
                menuItem(restaurant, "Signature Bowls", harvestProd),
                menuItem(restaurant, "Signature Bowls", medProd),
                menuItem(restaurant, "Salads", kaleProd),
                menuItem(restaurant, "Sides & Dips", hummusProd),
                menuItem(restaurant, "Drinks", lemonadeProd)
        ));
        restaurantRepo.save(restaurant);
    }

    private DeliveryZone zone(Company c, String name, String time, String rate, boolean active) {
        DeliveryZone z = new DeliveryZone();
        z.setCompany(c);
        z.setName(name);
        z.setDeliveryTime(time);
        z.setRate(new BigDecimal(rate));
        z.setIsActive(active);
        return z;
    }

    private Category cat(String name, String slug, Vertical vertical) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setVertical(vertical);
        return categoryRepo.save(c);
    }

    private Brand brand(String name, String slug) {
        Brand b = new Brand();
        b.setName(name);
        b.setSlug(slug);
        return brandRepo.save(b);
    }

    private Product retailProduct(Company company, Category category, Brand brand, String name, String slug,
                                  String desc, BigDecimal price, BigDecimal originalPrice, int stock, String badge,
                                  BigDecimal rating, int reviewCount, String imgUrl,
                                  List<String[]> colors, List<String[]> features, List<String[]> specs) {
        Product p = new Product();
        p.setCompany(company);
        p.setCategory(category);
        p.setBrand(brand);
        p.setVertical(Vertical.RETAIL);
        p.setName(name);
        p.setSlug(slug);
        p.setDescription(desc);
        p.setPrice(price);
        p.setOriginalPrice(originalPrice);
        p.setStock(stock);
        p.setBadge(badge);
        p.setRatingAvg(rating);
        p.setReviewCount(reviewCount);
        p.setIsActive(true);
        p.setCreatedAt(LocalDateTime.now());
        p.setUpdatedAt(LocalDateTime.now());

        ProductImage img = new ProductImage();
        img.setProduct(p);
        img.setUrl(imgUrl);
        img.setAlt(name);
        img.setSortOrder(0);
        p.getImages().add(img);

        for (String[] col : colors) {
            ProductColor pc = new ProductColor();
            pc.setProduct(p);
            pc.setName(col[0]);
            pc.setHex(col[1]);
            pc.setStock(stock);
            p.getColors().add(pc);
        }
        int order = 0;
        for (String[] f : features) {
            ProductFeature pf = new ProductFeature();
            pf.setProduct(p);
            pf.setTitle(f[0]);
            pf.setValue(f[1]);
            pf.setSortOrder(order++);
            p.getFeatures().add(pf);
        }
        order = 0;
        for (String[] s : specs) {
            ProductSpec ps = new ProductSpec();
            ps.setProduct(p);
            ps.setLabel(s[0]);
            ps.setValue(s[1]);
            ps.setSortOrder(order++);
            p.getSpecs().add(ps);
        }
        return productRepo.save(p);
    }

    private Product groceryProduct(Company company, Category category, Brand brand, String name, String slug,
                                   String desc, BigDecimal price, BigDecimal originalPrice, int stock, String badge,
                                   BigDecimal rating, int reviewCount, String imgUrl) {
        return retailProduct(company, category, brand, name, slug, desc, price, originalPrice, stock, badge,
                rating, reviewCount, imgUrl, List.of(), List.of(), List.of())
                .getId() != null ? markVertical(slug, Vertical.GROCERY) : null;
    }

    private Product markVertical(String slug, Vertical vertical) {
        Product p = productRepo.findBySlug(slug).orElseThrow();
        p.setVertical(vertical);
        return productRepo.save(p);
    }

    private Product foodProduct(Company company, String name, String slug, String desc, BigDecimal price, String imgUrl) {
        Product p = new Product();
        p.setCompany(company);
        p.setVertical(Vertical.FOOD);
        p.setName(name);
        p.setSlug(slug);
        p.setDescription(desc);
        p.setPrice(price);
        p.setStock(100);
        p.setRatingAvg(new BigDecimal("4.8"));
        p.setReviewCount(40);
        p.setIsActive(true);
        p.setCreatedAt(LocalDateTime.now());
        ProductImage img = new ProductImage();
        img.setProduct(p);
        img.setUrl(imgUrl);
        img.setAlt(name);
        img.setSortOrder(0);
        p.getImages().add(img);
        return productRepo.save(p);
    }

    private MenuItem menuItem(Restaurant r, String section, Product foodProduct) {
        MenuItem m = new MenuItem();
        m.setRestaurant(r);
        m.setSection(section);
        m.setName(foodProduct.getName());
        m.setDescription(foodProduct.getDescription());
        m.setPrice(foodProduct.getPrice());
        m.setImageUrl(foodProduct.getImages().isEmpty() ? null : foodProduct.getImages().get(0).getUrl());
        m.setIsAvailable(true);
        m.setProductId(foodProduct.getId());
        return m;
    }
}
