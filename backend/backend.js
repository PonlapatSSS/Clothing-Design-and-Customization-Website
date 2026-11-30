// Import required packages
const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
const mysql = require('mysql2/promise');
const multer = require('multer');
const fs = require('fs');
const { connect } = require('http2');

dotenv.config();

// Initialize Express application
const app = express();
const port = 3100;

// Track current user and admin ID
let userid = 0;
let adminid = 0;

//CORS middleware
app.use(cors({
  origin: 'http://localhost:3030',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Configure storage for pre-designed
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const collectionName = req.body.collectionName;
    const productName = req.body.productName;
    const dirPath = path.join(__dirname, 'images', 'tshirts', 'pre_designed', collectionName, productName);

    if (!fs.existsSync(dirPath)) {
      try {
        fs.mkdirSync(dirPath, { recursive: true });
      } catch (err) {
        console.error('Error creating directory:', err);
      }
    }
    
    cb(null, dirPath);
  },

  filename: function(req, file, cb) {
    let color = 'unknown';
    if (file.fieldname === 'blackShirtImage') color = 'black_B';
    if (file.fieldname === 'whiteShirtImage') color = 'white';
    if (file.fieldname === 'redShirtImage') color = 'red_R';
    if (file.fieldname === 'overallImage') color = 'red_R';
    const ext = path.extname(file.originalname);
    cb(null, `${color}${ext}`);
  }
});

// Configure storage for customized
const customizedStorage = multer.diskStorage({
  destination: function(req, file, cb) {
    const userId = userid;
    const timestamp = Date.now();
    const dirPath = path.join(__dirname, 'images', 'tshirts', 'customized', userId.toString(), timestamp.toString());

    if (!fs.existsSync(dirPath)) {
      try {
        fs.mkdirSync(dirPath, { recursive: true });
      } catch (err) {
        console.error('Error creating directory:', err);
      }
    }
    
    cb(null, dirPath);
  },
  filename: function(req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `design${ext}`);
  }
});

// Configure storage for image uploads
const uploadStorage = multer.diskStorage({
  destination: function(req, file, cb) {
    const dirPath = path.join(__dirname, 'images', 'uploads');

    if (!fs.existsSync(dirPath)) {
      try {
        fs.mkdirSync(dirPath, { recursive: true });
      } catch (err) {
        console.error('Error creating directory:', err);
      }
    }
    
    cb(null, dirPath);
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `image-${uniqueSuffix}${ext}`);
  }
});

// Create multer (some not use)
const uploadHandler = multer({ storage: uploadStorage });
const customizedUpload = multer({ storage: customizedStorage });
const upload = multer({ storage: storage });

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use('/images', express.static(path.join(__dirname, 'images')));

//Create MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

//test DB
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log(`Connected to DB: ${process.env.DB_DATABASE}`);
        connection.release();
    } catch (err) {
        console.error('Database connection error:', err);
    }
})();

//check does the server work
app.get('/test', (req, res) => {
  res.json({ message: 'Server is running' });
});

//check what admin is login
app.get('/testadmin', async (req, res) => {
  res.json({ message: `${adminid}` });
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Username and password are required' 
    });
  }

  try {
    const connection = await pool.getConnection();
    
    const [admins] = await connection.execute(
      'SELECT admin_ID, username, password FROM admin WHERE username = ?', 
      [username]
    );

    if (admins.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username' 
      });
    }
    
    const admin = admins[0];

    if (admin.password !== password) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid password' 
      });
    }

    await connection.execute(
      'INSERT INTO Admin_log(action_detail, action_type, time_stamp, success_status, admin_ID) VALUES(?, ?, NOW(), ?, ?)',
      ['Login Into The System', 'Login', 'Success', admin.admin_ID]
    );
    
    console.log(`Admin logged in with ID = ${admin.admin_ID}`);
    connection.release();
    adminid = admin.admin_ID;
    console.log(`Admin ID set to: ${adminid}`);
    
    return res.json({
      success: true,
      adminId: admin.admin_ID,
      username: admin.username,
      message: 'Admin login successful'
    });

  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during admin login' 
    });
  }
});

// User login
app.post('/api/user/login', async (req, res) => {
  const { usernameOrEmail, password } = req.body;
  
  if (!usernameOrEmail || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Username/email and password are required' 
    });
  }

  try {
    const connection = await pool.getConnection();
    
    const [users] = await connection.execute(
      'SELECT UserID, UserName, email, PassWord FROM User WHERE UserName = ? OR email = ?', 
      [usernameOrEmail, usernameOrEmail]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username or email' 
      });
    }

    const user = users[0];

    if (user.PassWord !== password) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid password' 
      });
    }

    await connection.execute(
      'INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID) VALUES(?, ?, NOW(), ?, ?)',
      ['Login Into The System', 'Login', 'Success', user.UserID]
    );
    
    console.log(`login with USER ID = ${user.UserID}`)
    userid = user.UserID;
    connection.release();

    return res.json({
      success: true,
      userId: user.UserID,
      username: user.UserName,
      email: user.email,
      message: 'User login successful'
    });
    
  } catch (error) {
    console.error('User login error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during user login' 
    });
  }
});

// Get T-shirt collection
app.get('/api/collections', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT DISTINCT collection_name as name FROM pre_designed');
    const collections = rows.map((row, index) => ({
      id: row.name,
      name: row.name
    }));
    res.json({
      success: true,
      collections: collections
    });
  } catch (error) {
    console.error('Error fetching collections:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch collections: ' + error.message
    });
  }

});

//Get a specific product's detail
app.get('/api/productsview', async (req, res) => {
  const productId = req.query.id;
  if (!productId) {
    return res.status(400).json({ 
      success: false, 
      message: 'Product ID is required' 
    });
  }

  try {
    const connection = await pool.getConnection();
    const query = `SELECT pd.*,t.product_name, t.price, t.description,cl.imagePath
                   FROM pre_designed pd 
                   JOIN T_shirt t ON pd.product_ID = t.product_ID 
                   JOIN color_option_list cl ON pd.product_ID = cl.product_ID 
                   WHERE pd.product_ID = ? AND cl.color_list = 'Black';
                   `;
    
    const whiteshirt = `select * FROM color_option_list WHERE product_ID = ? AND color_list = 'White';`
    const redshirt = `select * FROM color_option_list WHERE product_ID = ? AND color_list = 'Red';`

    const [rows] = await connection.execute(query, [productId]);
    const [white] = await connection.execute(whiteshirt, [productId]);
    const [red] = await connection.execute(redshirt, [productId]);
    
    connection.release();
    
    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }
    const product = {
      id: rows[0].product_ID,
      name: rows[0].product_name,
      collection_name: rows[0].collection_name,
      description: rows[0].description || 'No description available',
      price: rows[0].price,
      rating: rows[0].rating,
      image: rows[0].imagePath,
      blackshirt: rows[0].imagePath,
      whiteshirt: white[0].imagePath,
      redshirt: red[0].imagePath
    };
    
    return res.json({
      success: true,
      product: product
    });
    
  } catch (error) {
    console.error('Error fetching product details:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during product details lookup' 
    });
  }
});

// Handle image uploads
app.post('/api/upload', uploadHandler.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }
    const relativePath = path.join('images', 'uploads', req.file.filename);
    const imageUrl = `/${relativePath.replace(/\\/g, '/')}`;

    console.log('File uploaded successfully:', {
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: req.file.path,
      size: req.file.size,
      url: imageUrl
    });

    return res.status(200).json({
      success: true,
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('Error in upload:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: error.message
    });
  }
});

// Get products with optional filtering
app.get('/api/products', async (req, res) => {
  if (req.query.collection) {
    console.log(`Collection: ${req.query.collection}`);
  }
  if (req.query.minRating) {
    console.log(`Min Rating: ${req.query.minRating}`);
  }
  if (req.query.search) {
    console.log(`Search Query: ${req.query.search}`);
  }

  try {
    const connection = await pool.getConnection();

    let query = `
      SELECT pd.*, t.product_name, t.price, cl.imagePath 
      FROM pre_designed pd 
      JOIN T_shirt t ON pd.product_ID = t.product_ID 
      JOIN color_option_list cl ON pd.product_ID = cl.product_ID 
      WHERE 1=1 AND t.status = 'A'`;
    const queryParams = [];

    if (req.query.collection) {
      query += ' AND pd.collection_name = ?';
      queryParams.push(req.query.collection);
    }
    if (req.query.minRating) {
      query += ' AND pd.rating <= ?';
      queryParams.push(parseInt(req.query.minRating));
    }
    if (req.query.search) {
      query += ' AND (t.product_name LIKE ? OR pd.collection_name LIKE ?)';
      queryParams.push(`%${req.query.search}%`);
      queryParams.push(`%${req.query.search}%`);
    }
    query += ' AND cl.color_list = ?';
    queryParams.push('Black');

    const [rows] = await connection.execute(query, queryParams);
    connection.release();

    const products = rows.map(row => {
      return {
        collection_name: row.collection_name,
        rating: row.rating,
        image: row.imagePath,
        price: row.price,
        name: row.product_name,
        id: row.product_ID
      };
    });
    res.json({ success: true, products });

  } catch (error) {
    console.error('Error loading products from database:', error);
    res.status(500).json({ success: false, message: 'Failed to load products from database.' });
  }
});

// Create a new product (admin only for INSERT)
app.post('/api/products', express.json(), async (req, res) => {
  try {
    console.log("Received request body:", req.body);
    
    const productName = req.body.productName;
    const collectionName = req.body.collectionName;
    const description = req.body.description;
    const price = req.body.price;
    const rating = req.body.rating;
    const blackShirtImageUrl = req.body.blackShirtImageUrl;
    const whiteShirtImageUrl = req.body.whiteShirtImageUrl;
    const redShirtImageUrl = req.body.redShirtImageUrl;
    const overallImageUrl = req.body.overallImageUrl;

    if (!productName || !collectionName || !price || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    if (!adminid) {
      return res.status(401).json({
        success: false,
        message: 'Please log in as admin'
      });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const [tShirtResult] = await connection.execute(
        'INSERT INTO T_shirt (product_name, price, status, description) VALUES (?, ?, ?, ?)',
        [productName, parseFloat(price), 'A', description || '']
      );
      const productId = tShirtResult.insertId;
      
      await connection.execute(
        'INSERT INTO pre_designed (product_ID, collection_name, quantity_left, rating, admin_ID) VALUES (?, ?, ?, ?, ?)',
        [productId, collectionName, 30, parseInt(rating), adminid]
      );
      
      const colorOptions = [
        { color: 'Black', url: blackShirtImageUrl || overallImageUrl },
        { color: 'White', url: whiteShirtImageUrl || '/images/tshirts/placeholder.jpg' },
        { color: 'Red', url: redShirtImageUrl || '/images/tshirts/placeholder.jpg' }
      ];
      
      for (const { color, url } of colorOptions) {
        await connection.execute(
          'INSERT INTO color_option_list (product_ID, color_list, imagePath) VALUES (?, ?, ?)',
          [productId, color, url]
        );
      }
      
      await connection.commit();
      connection.release();
      
      return res.json({
        success: true,
        message: 'Product added successfully',
        productId: productId
      });
    }
    catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Error adding product:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during product addition: ' + error.message
    });
  }
});

// Delete a specific product (admin only for DELETE)
app.delete('/api/products/:id', async (req, res) => {
  const productId = req.params.id;
  
  if (!productId) {
    return res.status(400).json({
      success: false,
      message: 'Product ID is required'
    });
  }

  try {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    try {
      await connection.execute(
        'DELETE FROM added_to WHERE product_ID = ?',
        [productId]
      );

      await connection.execute(
        'DELETE FROM product_list WHERE product_ID = ?',
        [productId]
      );

      await connection.execute(
        'DELETE FROM color_option_list WHERE product_ID = ?',
        [productId]
      );

      await connection.execute(
        'DELETE FROM size_option_list WHERE product_ID = ?',
        [productId]
      );
      
      await connection.execute(
        'DELETE FROM contains WHERE product_ID = ?',
        [productId]
      );

      await connection.execute(
        'DELETE FROM pre_designed WHERE product_ID = ?',
        [productId]
      );
      
      await connection.execute(
        'DELETE FROM T_shirt WHERE product_ID = ?',
        [productId]
      );

      await connection.commit();
      connection.release();
      
      return res.json({
        success: true,
        message: `Product ${productId} successfully deleted`
      });
      
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
    
  } catch (error) {
    console.error('Error deleting product:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during product deletion'
    });
  }
});

// Get all customized products
app.get('/api/customized', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const query = `
      SELECT c.product_ID as id, c.approval_status as status, c.UserID as user, c.imagePath,
             cl.color_list, sl.size_list
      FROM customized c
      JOIN color_option_list cl ON c.product_ID = cl.product_ID
      JOIN size_option_list sl ON c.product_ID = sl.product_ID
      ORDER BY c.product_ID ASC
    `;
    
    const [rows] = await connection.execute(query);
    connection.release();
    
    const customizedP = rows.map(row => {
      return {
        id: row.id,
        user: row.user,
        status: row.status,
        image: row.imagePath,
        color: row.color_list,
        size: row.size_list
      };
    });
    
    res.json({ success: true, customizedP });

  } catch (error) {
    console.error('Error loading customized products:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to load customized products from database.'
    });
  }
});

// Update customized product (admin only for UPDATE)
app.put('/api/customized/:id/status', async (req, res) => {
  const productId = req.params.id;
  const { status } = req.body;
  
  if (!productId || !status) {
    return res.status(400).json({
      success: false,
      message: 'Product ID and status are required'
    });
  }
  
  if (status !== 'A' && status !== 'R') {
    return res.status(400).json({
      success: false,
      message: 'Invalid status value. Must be either "A" (approved) or "R" (rejected)'
    });
  }
  
  if (!adminid) {
    return res.status(401).json({
      success: false,
      message: 'Admin login required to update order status'
    });
  }
  
  try {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      await connection.execute(
        'UPDATE customized SET approval_status = ? WHERE product_ID = ?',
        [status, productId]
      );
      
      if (status === 'A') {
        await connection.execute(
          'UPDATE T_shirt SET status = "A" WHERE product_ID = ?',
          [productId]
        );
      } else if (status === 'R') {
        await connection.execute(
          'UPDATE T_shirt SET status = "R" WHERE product_ID = ?',
          [productId]
        );
      }
      
      await connection.execute(
        'INSERT INTO Admin_log(action_detail, action_type, time_stamp, success_status, admin_ID) VALUES(?, ?, NOW(), ?, ?)',
        [`${status === 'A' ? 'Approved' : 'Rejected'} customized order #${productId}`, `${status === 'A' ? 'Approved' : 'Rejected'}`, 'Success', adminid]
      );
      
      await connection.commit();
      connection.release();
      
      return res.json({
        success: true,
        message: `Order ${productId} ${status === 'A' ? 'approved' : 'rejected'} successfully`
      });
      
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
    
  } catch (error) {
    console.error('Error updating order status:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during status update'
    });
  }
});

// Submit a new customized t-shirt
app.post('/api/customized', express.json(), async (req, res) => {
  try {
    if (!userid) {
      return res.status(401).json({
        success: false,
        message: 'Please login to submit a customized t-shirt request'
      });
    }

    const { designImageUrl, color, size } = req.body;

    if (!color || !size || !designImageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Missing either: color, size, or image URL'
      });
    }

    console.log(designImageUrl);
    console.log(color);
    console.log(size);

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const [tShirtResult] = await connection.execute(
        'INSERT INTO T_shirt (product_name, price, status, description) VALUES (?, ?, ?, ?)',
        [`Custom Design from ${userid}`, 590.00, 'N', 'Customized t-shirt design']
      );
      
      const productId = tShirtResult.insertId;
            
      await connection.execute(
        'INSERT INTO customized (product_ID, dated_created, approval_status, UserID, imagePath) VALUES (?, NOW(), ?, ?, ?)',
        [productId, 'P', userid, designImageUrl]
      );

      await connection.execute(
        'INSERT INTO color_option_list (product_ID, color_list, imagePath) VALUES (?, ?, ?)',
        [productId, color, designImageUrl]
      );

      await connection.execute(
        'INSERT INTO size_option_list (product_ID, size_list) VALUES (?, ?)',
        [productId, size]
      );
      
      await connection.execute(
        'INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID) VALUES(?, ?, NOW(), ?, ?)',
        ['Submitted customized t-shirt design', 'Order', 'Success', userid]
      );
      
      await connection.commit();
      connection.release();
      
      return res.json({
        success: true,
        message: 'Customized t-shirt request submitted successfully',
        productId: productId
      });

    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Error submitting customized t-shirt request:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during submission: ' + error.message
    });
  }
});

// Admin / User logout
app.post('/api/user/logout', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    if(adminid > 0){
      await connection.execute(
        'INSERT INTO Admin_log(action_detail, action_type, time_stamp, success_status, admin_ID) VALUES(?, ?, NOW(), ?, ?)',
        ['Logout From The System', 'Logout', 'Success', adminid]
      );
      console.log(`Logged out admin with ID = ${adminid}`);
    }
    
    if(userid > 0){
      await connection.execute(
        'INSERT INTO user_log (action_detail, action_type, time_stamp, success_status, UserID) VALUES(?, ?, NOW(), ?, ?)',
        ['Logout From The System', 'Logout', 'Success', userid]
      ); 
      console.log(`Logged out user with ID = ${userid}`)
    }
    
    connection.release();
    
    adminid = 0;
    userid = 0;
    
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Error during logout process' });
  }
});

app.listen(port, () => {
  console.log(`Back-end server listening on port: ${port}`);
  console.log(`API accessible at http://localhost:${port}/api`);
});