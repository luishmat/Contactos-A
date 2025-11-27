<?php
// db.php - simple PDO connection. Configure these constants for your environment.
define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'contactos_db');
define('DB_USER', 'root');
define('DB_PASS', '');

function db(){
    static $pdo = null;
    if($pdo) return $pdo;
    $dsn = 'mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4';
    try{
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        return $pdo;
    }catch(PDOException $e){
        http_response_code(500);
        echo json_encode(['error'=>'DB connection failed: '.$e->getMessage()]);
        exit;
    }
}
