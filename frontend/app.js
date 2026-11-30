const express = require('express');
const path = require('path');
const app = express();
const port = 3030;

app.use('/css', express.static(path.join(__dirname, 'html', 'css')));
app.use('/js', express.static(path.join(__dirname, 'html', 'js')));
app.use('/img', express.static(path.join(__dirname, 'html', 'img')));
app.use('/images', express.static(path.join(__dirname, 'html', 'images')));

const router = express.Router();
app.use("/", router);

router.use(express.json());
router.use(express.urlencoded({ extended: true }));

function authenticateAdmin(req, res, next) {
  const cookies = req.headers.cookie;
  
  if (cookies && cookies.includes('userRole=admin')) {
    next();
  } else {
    res.send('<html><body><script>alert("You do not have permission"); window.location.href = "/adminlogin";</script></body></html>');
  }
}

app.listen(port, () => {
  console.log(`Front-end server listening on port: ${port}`);
});

router.get('/', (req, res) => {
  console.log(`Request at: /`);
  res.sendFile(path.join(`${__dirname}/html/homePage.html`));
});

router.get('/home', (req, res) => {
  console.log(`Request at: /home`);
  res.sendFile(path.join(`${__dirname}/html/homePage.html`));
});

router.get('/ourteam', (req, res) => {
  console.log(`Request at: /ourteam`);
  res.sendFile(path.join(`${__dirname}/html/ourTeam.html`));
});

router.get('/advancesearch', (req, res) => {
  console.log(`Request at: /advancesearch`);
  res.sendFile(path.join(`${__dirname}/html/advanceSearch.html`));
});

router.get('/management', authenticateAdmin, (req, res) => {
  console.log(`Request at: /management`);
  res.sendFile(path.join(`${__dirname}/html/option.html`));
});

router.get('/productManagement', (req, res) => {
  console.log(`Request at: /productmanagement`);
  res.sendFile(path.join(`${__dirname}/html/productManagement.html`));
});

router.get('/customizedManagement', (req, res) => {
  console.log(`Request at: /customizedManagement`);
  res.sendFile(path.join(`${__dirname}/html/customizedManagement.html`));
});

router.get('/adminlogin', (req, res) => {
  console.log(`Request at: /adminlogin`);
  res.sendFile(path.join(`${__dirname}/html/adminlogin.html`));
});

router.get('/userlogin', (req, res) => {
  console.log(`Request at: /userlogin`);
  res.sendFile(path.join(`${__dirname}/html/userlogin.html`));
});

router.get('/stocked', (req, res) => {
  console.log(`Request at: /stocked`);
  res.sendFile(path.join(`${__dirname}/html/stocked.html`));
});

router.get('/customized', (req, res) => {
  console.log(`Request at: /customized`);
  res.sendFile(path.join(`${__dirname}/html/customized.html`));
});

router.get('/stockedProduct', (req, res) => {
  console.log(`Request at: /stockedProduct`);
  res.sendFile(path.join(`${__dirname}/html/stockProduct.html`));
});

router.get('/adding', (req, res) => {
  console.log(`Request at: /adding`);
  res.sendFile(path.join(`${__dirname}/html/adding.html`));
});

router.get('/userinfo', (req, res) => {
  console.log(`Request at: /userinfo`);
  res.sendFile(path.join(`${__dirname}/html/user.html`));
});
