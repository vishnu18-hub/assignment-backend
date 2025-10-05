
module.exports = (sequelize, DataTypes) => {
  const Assignment = sequelize.define('Assignment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    dueDate: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM('Draft', 'Published', 'Completed'),
      allowNull: false,
      defaultValue: 'Draft',
    },
  });
  return Assignment;
};
