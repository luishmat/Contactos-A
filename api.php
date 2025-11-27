<?php
header('Content-Type: application/json; charset=utf-8');
// Simple API for contacts CRUD. Uses db.php (PDO).
require_once __DIR__ . '/db.php';

$action = isset($_GET['action']) ? $_GET['action'] : 'list';

try{
    $pdo = db();
    switch($action){
        case 'list':
            $stmt = $pdo->prepare('SELECT * FROM contacts ORDER BY order_index ASC, created_at DESC');
            $stmt->execute();
            $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['contacts'=>$rows]);
            break;

        case 'create':
            $name = $_POST['name'] ?? '';
            $phone = $_POST['phone'] ?? '';
            $email = $_POST['email'] ?? '';
            $address = $_POST['address'] ?? '';
            $notes = $_POST['notes'] ?? '';
            $stmt = $pdo->prepare('INSERT INTO contacts (name, phone, email, address, notes, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, "active", NOW(), NOW())');
            $stmt->execute([$name,$phone,$email,$address,$notes]);
            echo json_encode(['success'=>true, 'id'=>$pdo->lastInsertId()]);
            break;

        case 'update':
            $id = $_POST['id'] ?? null;
            if(!$id) throw new Exception('id required');
            $stmt = $pdo->prepare('UPDATE contacts SET name=?, phone=?, email=?, address=?, notes=?, updated_at=NOW() WHERE id=?');
            $stmt->execute([$_POST['name'], $_POST['phone'], $_POST['email'], $_POST['address'], $_POST['notes'], $id]);
            echo json_encode(['success'=>true]);
            break;

        case 'delete':
            $id = $_POST['id'] ?? null;
            if(!$id) throw new Exception('id required');
            $stmt = $pdo->prepare('DELETE FROM contacts WHERE id=?');
            $stmt->execute([$id]);
            echo json_encode(['success'=>true]);
            break;

        case 'change_status':
            $id = $_POST['id'] ?? null;
            $status = $_POST['status'] ?? null;
            if(!$id || !$status) throw new Exception('id and status required');
            $allowed = ['active','archived','spam','blocked'];
            if(!in_array($status, $allowed)) throw new Exception('invalid status');
            $stmt = $pdo->prepare('UPDATE contacts SET status=?, updated_at=NOW() WHERE id=?');
            $stmt->execute([$status, $id]);
            echo json_encode(['success'=>true]);
            break;

        case 'reorder':
            // expects order[] POST with ids in desired order
            $order = $_POST['order'] ?? null;
            if(!$order || !is_array($order)) throw new Exception('order array required');
            $pdo->beginTransaction();
            $i=1;
            $stmt = $pdo->prepare('UPDATE contacts SET order_index=?, updated_at=NOW() WHERE id=?');
            foreach($order as $id){ $stmt->execute([$i++, $id]); }
            $pdo->commit();
            echo json_encode(['success'=>true]);
            break;

        default:
            echo json_encode(['error'=>'Unknown action']);
            break;
    }
}catch(Exception $e){
    http_response_code(400);
    echo json_encode(['error'=>$e->getMessage()]);
}
