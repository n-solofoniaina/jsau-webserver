import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';
import createError from 'http-errors';
import { env } from "node:process";


import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';


const app = express();

app.use((req, res, next) => {
      res.set("Cache-Control", "no-store");
      next();
});


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = env.JSAU_REPOSITORY_DIR_PATH ?? "/tmp/jsau-data";
const imagesDir = path.join(DATA_DIR, "images");

app.use(express.urlencoded({ extended: false }));
//le souci de delete et put
import methodOverride from "method-override";

app.use(methodOverride((req) => {
        if (req.body && typeof req.body === 'object' && '_method' in req.body) {
        // look in urlencoded POST bodies and delete it
        const method = req.body._method;
        delete req.body._method;
        return method;
    }
}));




app.use("/images", express.static(imagesDir));
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

export default app ;
