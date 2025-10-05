
const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    port: process.env.DB_PORT,
    logging: false, 
  }
);

const User = require('./User')(sequelize, DataTypes);
const Assignment = require('./Assignment')(sequelize, DataTypes);


User.hasMany(Assignment, { foreignKey: 'teacherId' });
Assignment.belongsTo(User, { as: 'teacher', foreignKey: 'teacherId' });

const Submission = require('./Submission')(sequelize, DataTypes);
Submission.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
Submission.belongsTo(Assignment, { foreignKey: 'assignmentId' });
Assignment.hasMany(Submission, { foreignKey: 'assignmentId', as: 'submissions' });

module.exports = {
  sequelize,
  User,
  Assignment,
  Submission,
};
