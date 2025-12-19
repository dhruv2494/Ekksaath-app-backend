const fs = require('fs');
const path = require('path');

/**
 * SQL to Sequelize Data Type Mapper
 */
const sqlToSequelizeType = (sqlType) => {
  const typeMap = {
    'UUID': 'DataTypes.UUID',
    'VARCHAR': 'DataTypes.STRING',
    'TEXT': 'DataTypes.TEXT',
    'INTEGER': 'DataTypes.INTEGER',
    'BIGINT': 'DataTypes.BIGINT',
    'DECIMAL': 'DataTypes.DECIMAL',
    'NUMERIC': 'DataTypes.DECIMAL',
    'BOOLEAN': 'DataTypes.BOOLEAN',
    'DATE': 'DataTypes.DATEONLY',
    'TIMESTAMP': 'DataTypes.DATE',
    'TIME': 'DataTypes.TIME',
    'JSONB': 'DataTypes.JSONB',
    'JSON': 'DataTypes.JSON'
  };

  // Handle types with parameters like VARCHAR(100), DECIMAL(10,2)
  const baseType = sqlType.split('(')[0].toUpperCase();

  if (typeMap[baseType]) {
    // For VARCHAR and DECIMAL, include the size
    if (baseType === 'VARCHAR' || baseType === 'DECIMAL') {
      const params = sqlType.match(/\(([^)]+)\)/);
      if (params) {
        return `${typeMap[baseType]}(${params[1]})`;
      }
    }
    return typeMap[baseType];
  }

  // Handle ENUM types
  if (sqlType.includes('ENUM')) {
    return 'DataTypes.ENUM';
  }

  // Handle array types
  if (sqlType.includes('[]')) {
    const arrayType = sqlType.replace('[]', '').trim();
    return `DataTypes.ARRAY(${sqlToSequelizeType(arrayType)})`;
  }

  return 'DataTypes.STRING';
};

/**
 * Get module name from table name
 */
const getModuleName = (tableName) => {
  // Common/Core tables
  const commonTables = [
    'users', 'user_addresses', 'user_family_members', 'user_devices',
    'otp_verifications', 'admin_users', 'cities', 'localities',
    'service_zones', 'wallet_transactions', 'loyalty_transactions',
    'payments', 'saved_payment_methods', 'coupons', 'coupon_usage',
    'scratch_cards', 'fuel_coupons', 'notifications', 'notification_queue',
    'notification_templates', 'support_tickets', 'support_ticket_messages',
    'favorites', 'search_history', 'user_subscriptions', 'reminders',
    'referrals', 'security_events', 'app_settings', 'api_integrations',
    'banners', 'daily_analytics', 'vendor_daily_metrics', 'chat_rooms',
    'chat_messages'
  ];

  if (commonTables.includes(tableName)) return 'common';
  if (tableName.includes('restaurant') || tableName.includes('food') || tableName.includes('delivery_partner')) return 'food';
  if (tableName.includes('driver') || tableName.includes('cab') || tableName.includes('vehicle') || tableName.includes('ride') || tableName.includes('sos')) return 'cab';
  if (tableName.includes('doctor') || tableName.includes('prescription') && !tableName.includes('medicine')) return 'doctor';
  if (tableName.includes('lab') || tableName.includes('health') || tableName.includes('technician')) return 'lab';
  if (tableName.includes('medicine') || tableName.includes('pharmacy') || tableName.includes('pharma')) return 'medicine';
  if (tableName.includes('travel')) return 'travel';
  if (tableName.includes('hotel')) return 'hotel';
  if (tableName.includes('service_provider') || tableName.includes('service_booking') || tableName.includes('service_categories')) return 'homeService';

  return 'common';
};

/**
 * Convert table name to model name
 */
const tableToModelName = (tableName) => {
  return tableName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
};

/**
 * Generate Sequelize model content
 */
const generateModelContent = (tableName, columns, primaryKey) => {
  const modelName = tableToModelName(tableName);
  const moduleName = getModuleName(tableName);

  let modelContent = `const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const ${modelName} = sequelize.define('${modelName}', {
`;

  // Add columns
  columns.forEach((col, index) => {
    modelContent += `  ${col.name}: {\n`;
    modelContent += `    type: ${col.type}`;

    if (col.primaryKey) {
      modelContent += `,\n    primaryKey: true`;
      if (col.type === 'DataTypes.UUID') {
        modelContent += `,\n    defaultValue: DataTypes.UUIDV4`;
      }
    }

    if (!col.nullable) {
      modelContent += `,\n    allowNull: false`;
    } else {
      modelContent += `,\n    allowNull: true`;
    }

    if (col.unique) {
      modelContent += `,\n    unique: true`;
    }

    if (col.defaultValue) {
      modelContent += `,\n    defaultValue: ${col.defaultValue}`;
    }

    if (col.references) {
      modelContent += `,\n    references: {\n`;
      modelContent += `      model: '${col.references.table}',\n`;
      modelContent += `      key: '${col.references.key}'\n`;
      modelContent += `    }`;
      if (col.onDelete) {
        modelContent += `,\n    onDelete: '${col.onDelete}'`;
      }
    }

    if (col.enumValues) {
      // This will be handled in the type itself
    }

    modelContent += `\n  }`;

    if (index < columns.length - 1) {
      modelContent += ',';
    }

    modelContent += '\n';
  });

  modelContent += `}, {
  tableName: '${tableName}',
  timestamps: ${columns.some(c => c.name === 'created_at') ? 'true' : 'false'},
  underscored: true`;

  // Add paranoid if deleted_at exists
  if (columns.some(c => c.name === 'deleted_at')) {
    modelContent += `,\n  paranoid: true`;
  }

  modelContent += `\n});\n\n`;

  // Add toJSON method for user model to hide password
  if (tableName === 'users') {
    modelContent += `// Instance methods
${modelName}.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password_hash;
  return values;
};\n\n`;
  }

  modelContent += `module.exports = ${modelName};\n`;

  return modelContent;
};

console.log('Model generator script created. This is a template for generating models from SQL schema.');
console.log('To use this, you would need to parse the FINAL_DATABASE_SCHEMA.sql file and extract table definitions.');
