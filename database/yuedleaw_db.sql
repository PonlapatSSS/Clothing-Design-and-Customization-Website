-- YuedLeaw database: schema, triggers and sample data
-- MySQL 8. Run with: mysql -u root -p < database/yuedleaw_db.sql
-- All people, emails and passwords below are fictional demo data.

create database if not exists YuedLeaw_db;
use YuedLeaw_db;

-- =========================================================
-- Tables
-- =========================================================

create table admin(
admin_ID int primary key auto_increment,
F_name varchar(50),
L_name varchar(50),
email varchar(50) NOT NULL,
username varchar(50) not null,
password varchar(50) not null,
DOB date,
phone_no VARCHAR(15) not null,
gender char(1) not null check(gender in ('M', 'F'))
);

create table admin_log(
logID int primary key auto_increment,
action_detail varchar(50) not null,
action_type varchar(10) not null,
-- 'Login','Logout','Update','Add','Delete','Read','Approve','Reject'
time_stamp DATETIME not null,
success_status VARCHAR(7) NOT NULL,
-- 'Success','Failed','Pending'
admin_ID int not null,
foreign key (admin_ID) references admin(admin_ID)
);

create table user(
UserID int primary key auto_increment,
UserName varchar(50) not null,
DOB date,
email varchar(50) NOT NULL,
Phone_no VARCHAR(15),
Gender char(1) not null check(gender in ('M', 'F')),
PassWord varchar(50) not null,
F_name varchar(50),
L_name varchar(50)
);

CREATE TABLE address (
    address_ID INT PRIMARY KEY AUTO_INCREMENT,
    UserID INT NOT NULL,
    city VARCHAR(50) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country VARCHAR(50) NOT NULL,
    FOREIGN KEY (UserID) REFERENCES user(UserID)
);

create table t_shirt(
product_ID int primary key auto_increment,
price DECIMAL(5,2) not null,
product_name VARCHAR(50) not null,
status char(1) not null check (status in('A','N','P','R')),
description VARCHAR(255)
);

CREATE TABLE cart (
    cart_ID INT PRIMARY KEY AUTO_INCREMENT,
    total_amount DECIMAL(9,2) DEFAULT 0,
    UserID INT NOT NULL,
    FOREIGN KEY (UserID) REFERENCES user(UserID)
);

create table payment(
payment_ID int primary key auto_increment,
amount DECIMAL(9,2) not null,
method VARCHAR(50) not null,
UserID int not null,
cart_ID int not null,
foreign key (UserID) references user(UserID),
foreign key (cart_ID) references cart(cart_ID)
);

create table t_shirtorder(
order_no int primary key auto_increment,
order_status VARCHAR(10) NOT NULL,
-- 'Pending','Shipped','Completed'
order_datetime DATETIME not null,
billing_address VARCHAR(255) not null,
UserID int not null,
paymentID int not null,
foreign key (UserID) references user(UserID),
foreign key (paymentID) references payment(payment_ID)
);

CREATE TABLE contains(
    order_no INT NOT NULL,
    product_ID INT NOT NULL,
    order_quantity INT NOT NULL,
    PRIMARY KEY (order_no, product_ID),
    FOREIGN KEY (order_no) REFERENCES t_shirtorder(order_no),
    FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID)
);

create table pre_designed(
product_ID int primary key,
rating int not null check (rating between 1 and 5),
quantity_left int not null,
collection_name VARCHAR(50),
admin_ID int,
FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID),
foreign key (admin_ID) references admin(admin_ID)
);

create table customized(
product_ID int primary key,
dated_created datetime not null,
approval_status char(1) not null check (approval_status in ('A', 'P', 'N', 'R')),
UserID int not null,
imagePath VARCHAR(255),
FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID),
foreign key (UserID) references user(UserID)
);

CREATE TABLE size_option_list(
    product_ID INT NOT NULL,
    size_list CHAR(3) NOT NULL CHECK (size_list IN ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
    PRIMARY KEY (product_ID, size_list),
    FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID)
);

CREATE TABLE color_option_list(
    product_ID INT NOT NULL,
    color_list VARCHAR(20) NOT NULL,
    imagePath VARCHAR(255),
    PRIMARY KEY (product_ID, color_list),
    FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID)
);

CREATE TABLE product_list(
    UserID INT NOT NULL,
    cart_ID INT NOT NULL,
    product_ID INT NOT NULL,
    PRIMARY KEY (UserID, cart_ID, product_ID),
    FOREIGN KEY (cart_ID) REFERENCES cart(cart_ID),
    FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID)
);

CREATE TABLE added_to(
    UserID INT NOT NULL,
    cart_ID INT NOT NULL,
    product_ID INT NOT NULL,
    added_quantity INT NOT NULL,
    is_selected BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (UserID, cart_ID, product_ID),
    FOREIGN KEY (cart_ID) REFERENCES cart(cart_ID),
    FOREIGN KEY (product_ID) REFERENCES t_shirt(product_ID)
);

create table user_log(
logID int auto_increment primary key,
action_detail varchar(50),
action_type varchar(25) not null,
-- 'Login','Logout','Customize a T-shirt','Add to cart','Delete from cart','Make Payment'
time_stamp datetime,
success_status varchar(7) NOT NULL,
-- 'Success','Failed','Pending'
UserID int not null,
FOREIGN KEY(UserID) REFERENCES user(UserID)
);

-- =========================================================
-- Triggers
-- =========================================================

-- Admin activity log
DELIMITER //
CREATE TRIGGER log_add_pre_designed
AFTER INSERT ON pre_designed
FOR EACH ROW
BEGIN
    INSERT INTO admin_log (action_detail, action_type, time_stamp, success_status, admin_ID)
    VALUES ('Adding new T-shirt into the system', 'Create', NOW(), 'Success', NEW.admin_ID);
END //

CREATE TRIGGER log_update_pre_designed
AFTER UPDATE ON pre_designed
FOR EACH ROW
BEGIN
    INSERT INTO admin_log (action_detail, action_type, time_stamp, success_status, admin_ID)
    VALUES ('Updating T-shirt information', 'UPDATE', NOW(), 'Success', NEW.admin_ID);
END //

CREATE TRIGGER log_delete_pre_designed
AFTER DELETE ON pre_designed
FOR EACH ROW
BEGIN
    INSERT INTO admin_log (action_detail, action_type, time_stamp, success_status, admin_ID)
    VALUES ('Deleting T-shirt from the system', 'DELETE', NOW(), 'Success', OLD.admin_ID);
END //

-- Every new user gets an empty cart
CREATE TRIGGER auto_create_cart_for_user
AFTER INSERT ON user
FOR EACH ROW
BEGIN
    INSERT INTO cart (UserID, total_amount)
    VALUES (NEW.UserID, 0);
END //

-- Keep cart totals in sync with cart contents
CREATE TRIGGER update_cart_total_after_insert
AFTER INSERT ON added_to
FOR EACH ROW
BEGIN
    UPDATE cart c
    SET c.total_amount = (
        SELECT SUM(t.price * a.added_quantity)
        FROM added_to a
        JOIN t_shirt t ON a.product_ID = t.product_ID
        WHERE a.cart_ID = NEW.cart_ID
    )
    WHERE c.cart_ID = NEW.cart_ID;
END //

CREATE TRIGGER update_cart_total_after_update
AFTER UPDATE ON added_to
FOR EACH ROW
BEGIN
    UPDATE cart c
    SET c.total_amount = (
        SELECT SUM(t.price * a.added_quantity)
        FROM added_to a
        JOIN t_shirt t ON a.product_ID = t.product_ID
        WHERE a.cart_ID = NEW.cart_ID
    )
    WHERE c.cart_ID = NEW.cart_ID;
END //

CREATE TRIGGER update_cart_total_after_delete
AFTER DELETE ON added_to
FOR EACH ROW
BEGIN
    UPDATE cart c
    SET c.total_amount = (
        SELECT IFNULL(SUM(t.price * a.added_quantity), 0)
        FROM added_to a
        JOIN t_shirt t ON a.product_ID = t.product_ID
        WHERE a.cart_ID = OLD.cart_ID
    )
    WHERE c.cart_ID = OLD.cart_ID;
END //

-- A payment creates an order
CREATE TRIGGER after_payment_insert
AFTER INSERT ON payment
FOR EACH ROW
BEGIN
    INSERT INTO t_shirtorder (order_status, order_datetime, billing_address, UserID, paymentID)
    SELECT
        'Complete',
        NOW(),
        (SELECT CONCAT(city, ' ', country, ' ', postal_code)
         FROM address
         WHERE UserID = NEW.UserID
         LIMIT 1),
        NEW.UserID,
        NEW.payment_ID
    FROM address
    WHERE UserID = NEW.UserID
    LIMIT 1;
END //

-- An order copies the selected cart items into contains
CREATE TRIGGER after_order_creation_for_contains
AFTER INSERT ON t_shirtorder
FOR EACH ROW
BEGIN
    INSERT INTO contains (order_no, product_ID, order_quantity)
    SELECT
        NEW.order_no,
        a.product_ID,
        a.added_quantity
    FROM added_to a
    WHERE a.cart_ID = (SELECT cart_ID FROM payment WHERE payment_ID = NEW.paymentID)
    AND a.is_selected = TRUE;
END //

-- User activity log
CREATE TRIGGER log_add_to_cart
AFTER INSERT ON added_to
FOR EACH ROW
BEGIN
    INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID)
    VALUES (CONCAT('Added product ', NEW.product_ID, ' to the cart'), 'Add to cart', NOW(), 'Success', NEW.UserID);
END //

CREATE TRIGGER log_delete_from_cart
AFTER DELETE ON added_to
FOR EACH ROW
BEGIN
    INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID)
    VALUES (CONCAT('Deleted product ', OLD.product_ID, ' from the cart'), 'Delete from cart', NOW(), 'Success', OLD.UserID);
END //

CREATE TRIGGER log_make_payment
AFTER INSERT ON payment
FOR EACH ROW
BEGIN
    INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID)
    VALUES (CONCAT('Made payment of ', NEW.amount, ' for cart ', NEW.cart_ID), 'Make Payment', NOW(), 'Success', NEW.UserID);
END //

CREATE TRIGGER log_customization_activity
AFTER INSERT ON customized
FOR EACH ROW
BEGIN
    INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID)
    VALUES (CONCAT('Customized T-shirt ', NEW.product_ID, ' with approval status ', NEW.approval_status), 'Customize a T-shirt', NOW(), 'Success', NEW.UserID);
END //
DELIMITER ;

-- =========================================================
-- Sample data (fictional)
-- =========================================================

insert into admin(F_name, L_name, email, username, password, DOB, phone_no, gender)
values
('Somchai', 'Admin', 'admin1@yuedleaw.example', 'admin1', 'admin123', '1995-01-15', '0800000001', 'M'),
('Suda', 'Admin', 'admin2@yuedleaw.example', 'admin2', 'admin123', '1996-02-20', '0800000002', 'F'),
('Niran', 'Admin', 'admin3@yuedleaw.example', 'admin3', 'admin123', '1994-03-10', '0800000003', 'M'),
('Malee', 'Admin', 'admin4@yuedleaw.example', 'admin4', 'admin123', '1997-04-05', '0800000004', 'F'),
('Krit', 'Admin', 'admin5@yuedleaw.example', 'admin5', 'admin123', '1993-05-25', '0800000005', 'M'),
('Pim', 'Admin', 'admin6@yuedleaw.example', 'admin6', 'admin123', '1998-06-12', '0800000006', 'F'),
('Anan', 'Admin', 'admin7@yuedleaw.example', 'admin7', 'admin123', '1992-07-30', '0800000007', 'M'),
('Wan', 'Admin', 'admin8@yuedleaw.example', 'admin8', 'admin123', '1999-08-08', '0800000008', 'F'),
('Chai', 'Admin', 'admin9@yuedleaw.example', 'admin9', 'admin123', '1991-09-18', '0800000009', 'M'),
('Nok', 'Admin', 'admin10@yuedleaw.example', 'admin10', 'admin123', '1990-10-01', '0800000010', 'F');

insert into admin_log()
values ('1', 'Logging into the system', 'Login', NOW(), 'Success', 3);

insert into admin_log()
values ('2', 'Logging out of the system', 'Logout', NOW(), 'Success', 3);

insert into user(UserName, DOB, email, Phone_no, Gender, PassWord, F_name, L_name)
values
('demo_user', '2000-01-10', 'demo@yuedleaw.example', '0900000001', 'M', 'demo123', 'Demo', 'User'),
('alice', '1999-02-14', 'alice@yuedleaw.example', '0900000002', 'F', 'demo123', 'Alice', 'Wong'),
('ben', '2001-03-21', 'ben@yuedleaw.example', '0900000003', 'M', 'demo123', 'Ben', 'Carter'),
('jisoo', '1998-04-30', 'jisoo@yuedleaw.example', '0900000004', 'F', 'demo123', 'Jisoo', 'Park'),
('priya', '2002-05-09', 'priya@yuedleaw.example', '0900000005', 'F', 'demo123', 'Priya', 'Shah'),
('kenji', '1997-06-17', 'kenji@yuedleaw.example', '0900000006', 'M', 'demo123', 'Kenji', 'Sato'),
('nina', '2000-07-25', 'nina@yuedleaw.example', '0900000007', 'F', 'demo123', 'Nina', 'Rossi'),
('tawan', '1996-08-03', 'tawan@yuedleaw.example', '0900000008', 'M', 'demo123', 'Tawan', 'Srisuk'),
('mai', '2003-09-11', 'mai@yuedleaw.example', '0900000009', 'F', 'demo123', 'Mai', 'Nguyen'),
('omar', '1995-10-22', 'omar@yuedleaw.example', '0900000010', 'M', 'demo123', 'Omar', 'Haddad');

insert into address(UserID, city, postal_code, country)
values
('1', 'Bangkok', '10100', 'Thailand'),
('1', 'Nonthaburi', '11000', 'Thailand'),
('2', 'Texas', '73301', 'USA'),
('3', 'California', '90312', 'USA'),
('4', 'Seoul', '01000', 'Korea'),
('5', 'Bangkok', '10110', 'Thailand'),
('6', 'Seoul', '01007', 'Korea'),
('7', 'Prachuap Khiri Khan', '77000', 'Thailand'),
('8', 'Buriram', '31000', 'Thailand'),
('9', 'Chiang Mai', '50200', 'Thailand'),
('10', 'Nakhon Si Thammarat', '80000', 'Thailand');

-- Pre-designed T-shirts
insert into t_shirt(price, product_name, status, description)
values
(299.00, 'Mongkol Theatre', 'A', 'A high quality Mongkol film T-shirt'),
(399.00, 'Skibidi Vs CameraMan', 'A', 'The memorable battle between Skibidi and Cameraman on a T-shirt'),
(299.00, 'SpooderMan', 'A', 'Your favourite meme hero has arrived'),
(299.00, 'Doge', 'A', 'A tribute T-shirt for our beloved Doge'),
(299.00, 'MineCraft', 'A', 'The T-shirt we all wanted as kids'),
(199.00, 'Python', 'A', 'A Python T-shirt'),
(199.00, 'Java', 'A', 'A Java T-shirt'),
(199.00, 'C_lang', 'A', 'A C T-shirt'),
(199.00, 'HTML', 'A', 'An HTML T-shirt'),
(199.00, 'CSS', 'A', 'A CSS T-shirt'),
(199.00, 'JS', 'A', 'A JavaScript T-shirt');

insert into color_option_list(product_ID, color_list, imagePath)
values
(1, 'White', '/images/tshirts/pre_designed/TheatreShirts/MongkolTheatre/MongkolTheatre_W.png'),
(1, 'Black', '/images/tshirts/pre_designed/TheatreShirts/MongkolTheatre/MongkolTheatre_B.png'),
(1, 'Red', '/images/tshirts/pre_designed/TheatreShirts/MongkolTheatre/MongkolTheatre_R.png'),
(2, 'White', '/images/tshirts/pre_designed/KiddoShirt/skibidi/Skibidi_vs_Cam_W.png'),
(2, 'Black', '/images/tshirts/pre_designed/KiddoShirt/skibidi/Skibidi_vs_Cam_B.png'),
(2, 'Red', '/images/tshirts/pre_designed/KiddoShirt/skibidi/Skibidi_vs_Cam_R.png'),
(3, 'White', '/images/tshirts/pre_designed/MemeShirt/SpooderMan/SpooderMan_W.png'),
(3, 'Black', '/images/tshirts/pre_designed/MemeShirt/SpooderMan/SpooderMan_B.png'),
(3, 'Red', '/images/tshirts/pre_designed/MemeShirt/SpooderMan/SpooderMan_R.png'),
(4, 'White', '/images/tshirts/pre_designed/MemeShirt/Doge/Doge_W.png'),
(4, 'Black', '/images/tshirts/pre_designed/MemeShirt/Doge/Doge_B.png'),
(4, 'Red', '/images/tshirts/pre_designed/MemeShirt/Doge/Doge_R.png'),
(5, 'White', '/images/tshirts/pre_designed/KiddoShirt/minecraft/MineCraft_W.png'),
(5, 'Black', '/images/tshirts/pre_designed/KiddoShirt/minecraft/MineCraft_B.png'),
(5, 'Red', '/images/tshirts/pre_designed/KiddoShirt/minecraft/MineCraft_R.png'),
(6, 'White', '/images/tshirts/pre_designed/Programming_lang/Python/Python_W.png'),
(6, 'Black', '/images/tshirts/pre_designed/Programming_lang/Python/Python_B.png'),
(6, 'Red', '/images/tshirts/pre_designed/Programming_lang/Python/Python_R.png'),
(7, 'White', '/images/tshirts/pre_designed/Programming_lang/Java/Java_W.png'),
(7, 'Black', '/images/tshirts/pre_designed/Programming_lang/Java/Java_B.png'),
(7, 'Red', '/images/tshirts/pre_designed/Programming_lang/Java/Java_R.png'),
(8, 'White', '/images/tshirts/pre_designed/Programming_lang/C_lang/C_lang_W.png'),
(8, 'Black', '/images/tshirts/pre_designed/Programming_lang/C_lang/C_lang_B.png'),
(8, 'Red', '/images/tshirts/pre_designed/Programming_lang/C_lang/C_lang_R.png'),
(9, 'White', '/images/tshirts/pre_designed/Programming_lang/HTML/HTML_W.png'),
(9, 'Black', '/images/tshirts/pre_designed/Programming_lang/HTML/HTML_B.png'),
(9, 'Red', '/images/tshirts/pre_designed/Programming_lang/HTML/HTML_R.png'),
(10, 'White', '/images/tshirts/pre_designed/Programming_lang/CSS/CSS_W.png'),
(10, 'Black', '/images/tshirts/pre_designed/Programming_lang/CSS/CSS_B.png'),
(10, 'Red', '/images/tshirts/pre_designed/Programming_lang/CSS/CSS_R.png'),
(11, 'White', '/images/tshirts/pre_designed/Programming_lang/JS/JS_W.png'),
(11, 'Black', '/images/tshirts/pre_designed/Programming_lang/JS/JS_B.png'),
(11, 'Red', '/images/tshirts/pre_designed/Programming_lang/JS/JS_R.png');

insert into size_option_list(product_ID, size_list)
values
(1,'XS'),(1,'S'),(1,'M'),(1,'L'),(1,'XL'),(1,'XXL'),
(2,'XS'),(2,'S'),(2,'M'),(2,'L'),(2,'XL'),(2,'XXL'),
(3,'XS'),(3,'S'),(3,'M'),(3,'L'),(3,'XL'),(3,'XXL'),
(4,'XS'),(4,'S'),(4,'M'),(4,'L'),(4,'XL'),(4,'XXL'),
(5,'XS'),(5,'S'),(5,'M'),(5,'L'),(5,'XL'),(5,'XXL'),
(6,'XS'),(6,'S'),(6,'M'),(6,'L'),(6,'XL'),(6,'XXL'),
(7,'XS'),(7,'S'),(7,'M'),(7,'L'),(7,'XL'),(7,'XXL'),
(8,'XS'),(8,'S'),(8,'M'),(8,'L'),(8,'XL'),(8,'XXL'),
(9,'XS'),(9,'S'),(9,'M'),(9,'L'),(9,'XL'),(9,'XXL'),
(10,'XS'),(10,'S'),(10,'M'),(10,'L'),(10,'XL'),(10,'XXL'),
(11,'XS'),(11,'S'),(11,'M'),(11,'L'),(11,'XL'),(11,'XXL');

insert into pre_designed(product_ID, rating, quantity_left, collection_name, admin_ID)
values
(1, 4, 10, 'TheatreShirts', 3),
(2, 1, 20, 'KiddoShirt', 1),
(3, 4, 9, 'MemeShirt', 2),
(4, 5, 10, 'MemeShirt', 8),
(5, 4, 20, 'KiddoShirt', 7),
(6, 4, 10, 'Programming_lang', 4),
(7, 3, 20, 'Programming_lang', 5),
(8, 2, 9, 'Programming_lang', 6),
(9, 5, 10, 'Programming_lang', 9),
(10, 4, 20, 'Programming_lang', 10),
(11, 1, 9, 'Programming_lang', 1);

-- Customer-designed T-shirts
insert into t_shirt(price, product_name, status, description)
values
('590.00', 'DogGie', 'N', 'A dog that has had enough'),
('590.00', 'GitHub', 'N', 'Where developers settle their differences'),
('590.00', 'StackOverflow', 'N', 'Every developer ends up here eventually'),
('590.00', 'SageMommy', 'N', 'Game-inspired healer design'),
('590.00', 'JettDaddy', 'N', 'Game-inspired duelist design'),
('590.00', 'I miss her era', 'N', 'A nostalgic meme design'),
('590.00', 'CS major Job', 'N', 'For every CS student job hunting'),
('590.00', 'PM2.5', 'N', 'Bangkok air quality, on a shirt'),
('590.00', 'MooDengJa', 'N', 'Thailand''s favourite baby hippo'),
('590.00', 'LoneWolf', 'N', 'For the independent ones');

insert into customized(product_ID, dated_created, approval_status, UserID, imagePath)
values
(12, NOW(), 'P', '1', '/images/tshirts/customized/doggie.jpeg'),
(13, NOW(), 'A', '2', '/images/tshirts/customized/GitHub.png'),
(14, NOW(), 'R', '3', '/images/tshirts/customized/StackOverflow.png'),
(15, NOW(), 'R', '4', '/images/tshirts/customized/SageMommy.jpg'),
(16, NOW(), 'P', '5', '/images/tshirts/customized/JettDaddy.png'),
(17, NOW(), 'P', '6', '/images/tshirts/customized/imissherera.jpg'),
(18, NOW(), 'P', '7', '/images/tshirts/customized/CSmajorjob.jpg'),
(19, NOW(), 'P', '8', '/images/tshirts/customized/PM2.5.jpg'),
(20, NOW(), 'P', '9', '/images/tshirts/customized/MooDengJa.jpg'),
(21, NOW(), 'P', '10', '/images/tshirts/customized/LoneWolf.jpg');

insert into color_option_list(product_ID, color_list, imagePath)
values
(12, 'White', '/images/tshirts/customized/doggie.jpeg'),
(13, 'Yellow', '/images/tshirts/customized/GitHub.png'),
(14, 'Blue', '/images/tshirts/customized/StackOverFlow.png'),
(15, 'White', '/images/tshirts/customized/SageMommy.jpg'),
(16, 'Black', '/images/tshirts/customized/JettDaddy.png'),
(17, 'Red', '/images/tshirts/customized/imissherera.jpg'),
(18, 'Green', '/images/tshirts/customized/CSmajorjob.jpg'),
(19, 'Black', '/images/tshirts/customized/PM2.5.jpg'),
(20, 'Red', '/images/tshirts/customized/MooDengJa.jpg'),
(21, 'Red', '/images/tshirts/customized/LoneWolf.jpg');

insert into size_option_list(product_ID, size_list)
values (12,'XS'),(13,'XXL'),(14,'S'),(15,'M'),(16,'XS'),
(17,'XS'),(18,'XS'),(19,'L'),(20,'XS'),(21,'XL');

-- Carts (cart_ID = UserID, created by the auto_create_cart_for_user trigger)
insert into product_list(UserID, cart_ID, product_ID)
values
(1, 1, 1), (1, 1, 2), (2, 2, 1), (2, 2, 3), (5, 5, 2),
(1, 1, 12), (2, 2, 13), (3, 3, 14), (4, 4, 15), (5, 5, 16),
(6, 6, 17), (7, 7, 18), (8, 8, 19), (9, 9, 20), (10, 10, 21);

insert into added_to(UserID, cart_ID, product_ID, added_quantity, is_selected)
values
(1, 1, 1, 1, 1), (1, 1, 2, 1, 0), (1, 1, 4, 1, 1),
(2, 2, 1, 2, 1), (2, 2, 3, 1, 1), (5, 5, 2, 4, 1),
(1, 1, 12, 1, 1), (2, 2, 13, 1, 1), (3, 3, 14, 1, 1), (4, 4, 15, 1, 1), (5, 5, 16, 1, 1),
(6, 6, 17, 1, 1), (7, 7, 18, 1, 1), (8, 8, 19, 1, 1), (9, 9, 20, 1, 1), (10, 10, 21, 1, 1);

-- One payment per cart; triggers create the orders, order lines and log entries
INSERT INTO payment (amount, method, UserID, cart_ID)
SELECT SUM(t.price * a.added_quantity),
       ELT(1 + MOD(a.cart_ID - 1, 3), 'Credit Card', 'PromptPay', 'PayPal'),
       a.UserID, a.cart_ID
FROM added_to a
JOIN t_shirt t ON a.product_ID = t.product_ID
WHERE a.is_selected = TRUE
GROUP BY a.UserID, a.cart_ID
ORDER BY a.cart_ID;
