<?php
declare(strict_types=1);

require_once __DIR__ . '/config/database.example.php';
require_once __DIR__ . '/lib/Security.php';
require_once __DIR__ . '/lib/Mailer.php';

mq_apply_security_headers();
mq_verify_csrf_for_mutations();

$pdo = mq_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$route = preg_replace('#^/api#', '', $uriPath);
$body = json_decode(file_get_contents('php://input') ?: '{}', true) ?: [];

function mq_notify(PDO $pdo, string $scope, string $type, string $title, string $message, ?int $userId = null): void {
    $stmt = $pdo->prepare('INSERT INTO notifications (target_scope, target_user_id, type, title, message) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$scope, $userId, $type, $title, $message]);
}

function mq_log(PDO $pdo, string $actor, string $role, string $action, string $details = ''): void {
    $stmt = $pdo->prepare('INSERT INTO activity_logs (actor_name, actor_role, action, details) VALUES (?, ?, ?, ?)');
    $stmt->execute([$actor, $role, $action, $details]);
}

// ---------------- AUTH ----------------
if ($route === '/auth/bootstrap-status' && $method === 'GET') {
    $hasAdmin = (bool)$pdo->query("SELECT id FROM users WHERE account_type = 'staff' AND role = 'admin' LIMIT 1")->fetch();
    $hasEnv = mq_env('ADMIN_PASSCODE', '') !== '';
    mq_json_response(['hasClaimedAdmin' => $hasAdmin, 'hasEnvPasscode' => $hasEnv]);
}

if ($route === '/auth/claim-admin' && $method === 'POST') {
    $hasAdmin = (bool)$pdo->query("SELECT id FROM users WHERE account_type = 'staff' AND role = 'admin' LIMIT 1")->fetch();
    if (mq_env('ADMIN_PASSCODE', '') !== '' || $hasAdmin) {
        mq_json_response(['error' => 'Admin account already claimed or configured.'], 403);
    }
    $name = trim((string)($body['name'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $phone = trim((string)($body['phone'] ?? '0310-6123531'));
    $pass = (string)($body['password'] ?? '');
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 8) {
        mq_json_response(['error' => 'Valid name, email, and password (8+ chars) required.'], 400);
    }
    $perms = json_encode(['products','orders','customers','inventory','cms','coupons','reports','staff','joyland','primemart','directory','notifications']);
    $stmt = $pdo->prepare('INSERT INTO users (name, email, phone, password_hash, account_type, role, permissions_json, status, city, address) VALUES (?, ?, ?, ?, "staff", "admin", ?, "active", "Qadirabad", "Main Lari Adda, Qadirabad")');
    $stmt->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT), $perms]);
    $uid = (int)$pdo->lastInsertId();
    mq_log($pdo, $name, 'admin', 'Admin Account Claimed', $email);
    $token = mq_sign_token(['userId' => $uid, 'accountType' => 'staff', 'role' => 'admin']);
    mq_json_response(['token' => $token, 'user' => ['id' => $uid, 'name' => $name, 'email' => $email, 'phone' => $phone, 'accountType' => 'staff', 'role' => 'admin', 'permissions' => json_decode($perms, true), 'status' => 'active']], 201);
}

if ($route === '/auth/register' && $method === 'POST') {
    $name = trim((string)($body['name'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $phone = trim((string)($body['phone'] ?? ''));
    $pass = (string)($body['password'] ?? '');
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '' || strlen($pass) < 6) {
        mq_json_response(['error' => 'Valid name, email, phone, and password (6+ chars) required.'], 400);
    }
    $exists = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $exists->execute([$email]);
    if ($exists->fetch()) {
        mq_json_response(['error' => 'Email already registered.'], 409);
    }
    $stmt = $pdo->prepare('INSERT INTO users (name, email, phone, password_hash, account_type, status, city, address) VALUES (?, ?, ?, ?, "customer", "active", ?, ?)');
    $stmt->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT), (string)($body['city'] ?? ''), (string)($body['address'] ?? '')]);
    $uid = (int)$pdo->lastInsertId();
    mq_notify($pdo, 'admin', 'new_customer', 'New Customer Registered', "$name ($phone) registered.");
    mq_send_notification_email($email, 'Welcome to Mall of Qadirabad by Riwaj', "Dear $name,\nYour customer account is now active.");
    $token = mq_sign_token(['userId' => $uid, 'accountType' => 'customer']);
    mq_json_response(['token' => $token, 'user' => ['id' => $uid, 'name' => $name, 'email' => $email, 'phone' => $phone, 'accountType' => 'customer', 'status' => 'active']], 201);
}

if ($route === '/auth/login' && $method === 'POST') {
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $pass = (string)($body['password'] ?? '');
    $portal = (string)($body['portal'] ?? 'customer');
    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $row = $stmt->fetch();
    if (!$row || !password_verify($pass, $row['password_hash'])) {
        mq_json_response(['error' => 'Invalid email or password.'], 401);
    }
    if ($row['status'] !== 'active') {
        mq_json_response(['error' => 'Account disabled.'], 403);
    }
    if ($portal === 'staff' && $row['account_type'] !== 'staff') {
        mq_json_response(['error' => 'Staff authorization required.'], 403);
    }
    $perms = json_decode((string)($row['permissions_json'] ?? '[]'), true) ?: [];
    $token = mq_sign_token(['userId' => (int)$row['id'], 'accountType' => $row['account_type'], 'role' => $row['role']]);
    mq_json_response(['token' => $token, 'user' => [
        'id' => (int)$row['id'], 'name' => $row['name'], 'email' => $row['email'], 'phone' => $row['phone'],
        'accountType' => $row['account_type'], 'role' => $row['role'], 'permissions' => $perms, 'status' => $row['status']
    ]]);
}

// ---------------- PRODUCTS & ORDERS ----------------
if ($route === '/products' && $method === 'GET') {
    $rows = $pdo->query('SELECT * FROM products ORDER BY is_featured DESC, id DESC')->fetchAll();
    $mapped = array_map(fn($r) => [
        'id' => (int)$r['id'], 'sku' => $r['sku'], 'articleNumber' => $r['article_number'], 'name' => $r['name'],
        'nameUr' => $r['name_ur'], 'category' => $r['category'], 'subcategory' => $r['subcategory'], 'brand' => $r['brand'],
        'storeType' => $r['store_type'], 'purchasePrice' => (float)$r['purchase_price'], 'sellingPrice' => (float)$r['selling_price'],
        'discountPrice' => $r['discount_price'] !== null ? (float)$r['discount_price'] : null,
        'sizes' => json_decode($r['sizes_json'], true) ?: [], 'colors' => json_decode($r['colors_json'], true) ?: [],
        'stockQty' => (int)$r['stock_qty'], 'lowStockThreshold' => (int)$r['low_stock_threshold'],
        'isFeatured' => (bool)$r['is_featured'], 'isBestseller' => (bool)$r['is_bestseller'],
        'isNewArrival' => (bool)$r['is_new_arrival'], 'isAvailable' => (bool)$r['is_available'],
        'images' => json_decode($r['images_json'], true) ?: [], 'description' => $r['description'], 'descriptionUr' => $r['description_ur'],
    ], $rows);
    mq_json_response(['products' => $mapped]);
}

if ($route === '/orders' && $method === 'POST') {
    $user = mq_current_user($pdo);
    $items = $body['items'] ?? [];
    if (empty($body['customerName']) || empty($body['customerPhone']) || empty($body['shippingAddress']) || !is_array($items) || count($items) === 0) {
        mq_json_response(['error' => 'Customer details and items are required.'], 400);
    }
    $pdo->beginTransaction();
    try {
        $subtotal = 0.0;
        $resolved = [];
        $prodStmt = $pdo->prepare('SELECT * FROM products WHERE id = ? FOR UPDATE');
        $updStock = $pdo->prepare('UPDATE products SET stock_qty = ? WHERE id = ?');
        foreach ($items as $it) {
            $pid = (int)($it['productId'] ?? 0);
            $qty = (int)($it['quantity'] ?? 0);
            if ($pid <= 0 || $qty <= 0) throw new RuntimeException('Invalid item.');
            $prodStmt->execute([$pid]);
            $p = $prodStmt->fetch();
            if (!$p || !$p['is_available'] || (int)$p['stock_qty'] < $qty) {
                throw new RuntimeException('Insufficient stock for product ID ' . $pid);
            }
            $unit = ($p['discount_price'] !== null && (float)$p['discount_price'] > 0 && (float)$p['discount_price'] < (float)$p['selling_price'])
                ? (float)$p['discount_price'] : (float)$p['selling_price'];
            $subtotal += $unit * $qty;
            $newStock = (int)$p['stock_qty'] - $qty;
            $updStock->execute([$newStock, $pid]);
            $resolved[] = ['p' => $p, 'qty' => $qty, 'unit' => $unit, 'size' => (string)($it['size'] ?? 'Standard'), 'color' => (string)($it['color'] ?? 'Default'), 'newStock' => $newStock];
        }
        $delivery = $subtotal >= 5000 ? 0.0 : 250.0;
        $total = $subtotal + $delivery;
        $orderNo = 'MQ-' . date('Ymd') . '-' . random_int(1000, 9999);
        $methodPay = in_array($body['paymentMethod'] ?? '', ['Cash on Delivery', 'Bank Transfer', 'Easypaisa', 'JazzCash'], true) ? $body['paymentMethod'] : 'Cash on Delivery';
        $payStatus = $methodPay === 'Cash on Delivery' ? 'Unpaid' : 'Pending Verification';

        $insOrder = $pdo->prepare('INSERT INTO orders (order_number, customer_id, customer_name, customer_email, customer_phone, shipping_address, city, postal_code, payment_method, payment_status, order_status, subtotal, delivery_charge, discount_amount, total_amount, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "Pending", ?, ?, 0, ?, ?)');
        $insOrder->execute([$orderNo, $user['id'] ?? null, trim((string)$body['customerName']), trim((string)($body['customerEmail'] ?? '')), trim((string)$body['customerPhone']), trim((string)$body['shippingAddress']), trim((string)($body['city'] ?? 'Qadirabad')), trim((string)($body['postalCode'] ?? '')), $methodPay, $payStatus, $subtotal, $delivery, $total, trim((string)($body['notes'] ?? ''))]);
        $orderId = (int)$pdo->lastInsertId();

        $insItem = $pdo->prepare('INSERT INTO order_items (order_id, product_id, sku, product_name, size, color, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($resolved as $r) {
            $insItem->execute([$orderId, (int)$r['p']['id'], $r['p']['sku'], $r['p']['name'], $r['size'], $r['color'], $r['qty'], $r['unit'], $r['unit'] * $r['qty']]);
        }
        mq_notify($pdo, 'admin', 'new_order', "New Order $orderNo", "Rs. " . number_format($total) . " ($methodPay)");
        $pdo->commit();
        mq_json_response(['order' => ['id' => $orderId, 'orderNumber' => $orderNo, 'totalAmount' => $total, 'orderStatus' => 'Pending']], 201);
    } catch (Throwable $e) {
        $pdo->rollBack();
        mq_json_response(['error' => $e->getMessage()], 400);
    }
}

if ($route === '/orders/track' && $method === 'GET') {
    $orderNo = strtoupper(trim((string)($_GET['orderNumber'] ?? '')));
    $phone = trim((string)($_GET['phone'] ?? ''));
    $stmt = $pdo->prepare('SELECT * FROM orders WHERE UPPER(order_number) = ? AND customer_phone = ? LIMIT 1');
    $stmt->execute([$orderNo, $phone]);
    $order = $stmt->fetch();
    if (!$order) mq_json_response(['error' => 'Order not found.'], 404);
    mq_json_response(['order' => $order]);
}

if ($route === '/joyland' && $method === 'GET') {
    $rides = $pdo->query('SELECT * FROM joyland_rides ORDER BY id ASC')->fetchAll();
    mq_json_response(['ticketPrice' => 500, 'rides' => $rides]);
}

if ($route === '/directory' && $method === 'GET') {
    $shops = $pdo->query('SELECT * FROM mall_shops ORDER BY floor ASC, id ASC')->fetchAll();
    mq_json_response(['shops' => $shops]);
}

if ($route === '/admin/dashboard' && $method === 'GET') {
    mq_require_permission($pdo, 'orders');
    $stats = $pdo->query("SELECT COALESCE(SUM(total_amount),0) AS total_sales, COUNT(*) AS total_orders FROM orders WHERE order_status != 'Cancelled'")->fetch();
    mq_json_response(['summary' => $stats]);
}

mq_json_response(['error' => 'Endpoint not found.'], 404);
