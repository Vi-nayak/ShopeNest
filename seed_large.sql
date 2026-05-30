USE shopnest_db;

-- Disable foreign key checks to allow clearing tables
SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM cart_items;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM payments;
DELETE FROM products;
DELETE FROM categories;
SET FOREIGN_KEY_CHECKS = 1;

-- Insert Categories
INSERT INTO categories (id, name) VALUES 
(1, 'Electronics'),
(2, 'Fashion'),
(3, 'Home & Living'),
(4, 'Books'),
(5, 'Sports & Outdoors');

-- Insert Products (50 high-quality products)
INSERT INTO products (name, description, price, stock_quantity, image_url, category_id, created_at) VALUES
-- Category 1: Electronics
('Wireless Noise-Canceling Headphones', 'Experience premium sound with industry-leading active noise cancellation.', 12499.00, 25, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('Mechanical Gaming Keyboard', 'Tactile blue switches, RGB backlighting, and a durable aluminum frame.', 4599.00, 15, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('Ultra-Slim Power Bank 20000mAh', 'High-capacity fast-charging power bank with dual USB outputs.', 1999.00, 50, 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('Smart Fitness Watch Series 5', 'Track your heart rate, sleep, steps, and receive smartphone notifications.', 5499.00, 20, 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('Ergonomic Vertical Wireless Mouse', 'Designed to reduce muscle strain and improve hand comfort during long work sessions.', 1499.00, 35, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('4K Ultra HD Smart Projector', 'Stunning 4K resolution, built-in Android OS, Google Assistant, and high-fidelity speakers.', 34999.00, 10, 'https://images.unsplash.com/photo-1535016120720-40c646be5580?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('Dual-Band Wi-Fi 6 Router', 'Next-gen speeds up to 1.8 Gbps for smoother streaming, gaming, and downloading.', 3899.00, 40, 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('Portable Bluetooth Speaker', 'IPX7 waterproof, deep bass, 24-hour playtime, and wireless dual-pairing feature.', 2999.00, 60, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('FHD Webcam with Dual Microphone', '1080p stream webcam with auto light correction, privacy shutter, and mounting clip.', 2499.00, 45, 'https://images.unsplash.com/photo-1612444530582-fc66183b16f7?q=80&w=600&auto=format&fit=crop', 1, NOW()),
('27-inch Curved Gaming Monitor', '144Hz refresh rate, 1ms response time, FreeSync technology, and eye-care features.', 18999.00, 12, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600&auto=format&fit=crop', 1, NOW()),

-- Category 2: Fashion
('Classic Leather Jacket', 'Premium genuine sheepskin leather jacket in sleek black.', 7999.00, 10, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Minimalist Canvas Backpack', 'Water-resistant daily commuter backpack with 15-inch laptop sleeve.', 1899.00, 30, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Denim Jacket Vintage Blue', 'Classic button-up denim jacket with a relaxed, vintage washed style.', 2499.00, 18, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Premium Running Shoes', 'Lightweight, breathable mesh running shoes with responsive cushioning.', 3999.00, 25, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Polarized Aviator Sunglasses', 'UV400 protection sunglasses with classic metal frame and polarized lenses.', 1299.00, 40, 'https://images.unsplash.com/photo-1513900331407-c07a94123db1?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Woolen Trench Coat', 'Double-breasted elegant warm coat made with premium merino wool blend.', 5499.00, 8, 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Cotton Casual Slim Fit Shirt', 'Breathable pure cotton casual shirt, perfect for everyday office or outing wear.', 1199.00, 35, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Athletic Training Joggers', 'Quick-dry activewear trousers with zipped side pockets and elastic waistband.', 1499.00, 50, 'https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Leather Quartz Wristwatch', 'Scratch-resistant sapphire glass face with comfortable genuine brown leather strap.', 2999.00, 15, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=600&auto=format&fit=crop', 2, NOW()),
('Lightweight Raincoat Waterproof', 'Packable rain jacket with adjustable hood, perfect for monsoon commuting.', 1799.00, 28, 'https://images.unsplash.com/photo-1548883354-7622d03aca27?q=80&w=600&auto=format&fit=crop', 2, NOW()),

-- Category 3: Home & Living
('Cosmic Glass Tumbler', 'A premium double-walled borosilicate glass tumbler with a lustrous cosmic finish.', 1299.00, 45, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('AeroPress Go Travel Coffee Maker', 'Brews smooth, rich espresso-style coffee in under a minute, optimized for travel.', 3499.00, 30, 'https://images.unsplash.com/photo-1579888944880-e970b1c09ebc?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Scented Soy Candle Set', 'Set of 3 hand-poured soy candles: lavender, vanilla, and sandalwood scents.', 899.00, 35, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Memory Foam Pillow', 'Ergonomic contour memory foam pillow for neck pain relief and better sleep.', 1499.00, 20, 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Double-Wall Espresso Cups (Set of 2)', 'Insulated espresso shot glasses that keep drinks hot without burning hands.', 799.00, 25, 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Smart LED Ambient Desk Lamp', 'Adjustable brightness and color temperatures, compatible with smart home control apps.', 2299.00, 30, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Ultrasonic Cool Mist Humidifier', 'Super quiet operation with auto-shutoff, ideal for bedrooms and baby nurseries.', 1899.00, 40, 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Non-Stick Ceramic Cookware Set', 'Set of 8 hard anodized toxin-free cooking pans and pots with lids.', 4599.00, 15, 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Handwoven Cotton Throw Blanket', 'Soft textured knitted boho blanket for sofa, bed, and decorative home accent.', 1599.00, 25, 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?q=80&w=600&auto=format&fit=crop', 3, NOW()),
('Modern Bamboo Bread Box', 'Two-layer design with large storage capacity to keep your bakery fresh.', 1299.00, 22, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop', 3, NOW()),

-- Category 4: Books
('The Art of Computer Programming', 'Donald Knuth’s classic monograph series on algorithms and data structures.', 5299.00, 8, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Design Patterns', 'Elements of Reusable Object-Oriented Software. The definitive catalog of design patterns.', 3899.00, 12, 'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Clean Code', 'A Handbook of Agile Software Craftsmanship by Robert C. Martin (Uncle Bob).', 1299.00, 15, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Introduction to Algorithms (CLRS)', 'The comprehensive and standard textbook on algorithms and complexity analysis.', 4999.00, 10, 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Effective Java', 'Best practices guide for the Java platform, written by Joshua Bloch.', 2499.00, 14, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Cracking the Coding Interview', '189 programming questions and solutions to help you ace software engineer interviews.', 1899.00, 20, 'https://images.unsplash.com/photo-1588666309990-d68f08e3d4a6?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Designing Data-Intensive Applications', 'The definitive guide to help developers learn how to build reliable, scalable systems.', 2999.00, 18, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Compilers: Principles, Techniques, & Tools', 'Known as the "Dragon Book", this is the standard compiler construction textbook.', 4299.00, 7, 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Refactoring', 'Improving the Design of Existing Code (2nd Edition) by Martin Fowler.', 3199.00, 11, 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?q=80&w=600&auto=format&fit=crop', 4, NOW()),
('Head First Design Patterns', 'A brain-friendly guide to design patterns, visually rich and highly engaging.', 1599.00, 25, 'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600&auto=format&fit=crop', 4, NOW()),

-- Category 5: Sports & Outdoors
('High-Performance Yoga Mat', 'Non-slip eco-friendly rubber yoga mat with alignment lines.', 2299.00, 20, 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Stainless Steel Insulated Water Bottle', 'Double-wall vacuum insulated flask that keeps drinks cold for 24 hours.', 1199.00, 50, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Resistance Bands Set (5 levels)', 'Heavy-duty latex loop exercise bands with handles and door anchor.', 699.00, 30, 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Ultralight Camping Hammock', 'Double parachute nylon hammock with tree straps for backyard or hiking.', 1599.00, 15, 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Adjustable Dumbbells (Pair)', 'Space-saving adjustable dumbbells selectors from 2.5kg to 24kg each.', 8999.00, 6, 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('4-Person Waterproof Camping Tent', 'Double-layer dome tent with rainfly, mesh windows, and easy setup design.', 5999.00, 12, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Lightweight Folding Trekking Poles', 'Collapsible carbon fiber walking sticks with cork grips and mud baskets.', 1799.00, 22, 'https://images.unsplash.com/photo-1563299883-3b634020a67a?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Waterproof Hiking Backpack 50L', 'High capacity outdoor rucksack with rain cover for climbing and camping.', 3299.00, 18, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Premium Leather Boxing Gloves', 'Heavy bag sparring gloves with wrist lock closure and triple-density foam.', 2499.00, 15, 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=600&auto=format&fit=crop', 5, NOW()),
('Speed Skipping Jump Rope', 'Ball bearing adjustable skipping rope, perfect for HIIT and cardio workouts.', 499.00, 40, 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600&auto=format&fit=crop', 5, NOW());
