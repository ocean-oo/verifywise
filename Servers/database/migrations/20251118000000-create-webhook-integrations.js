'use strict';
const { getTenantHash } = require("../../dist/tools/getTenantHash");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // ========================================
      // PUBLIC SCHEMA - Shared Reference Data
      // ========================================

      // Add "Send Webhook" automation action to public.automation_actions
      await queryInterface.sequelize.query(
        `INSERT INTO public.automation_actions (key, label, description, default_params)
         VALUES ('send_webhook', 'Send Webhook', 'Sends a webhook to an external system.', '{"webhook_integration_id": null}'::jsonb)
         ON CONFLICT (key) DO NOTHING;`,
        { transaction }
      );

      // Link send_webhook action to all existing triggers in public.automation_triggers_actions
      await queryInterface.sequelize.query(
        `INSERT INTO public.automation_triggers_actions (trigger_id, action_id)
         SELECT t.id, a.id
         FROM public.automation_triggers t, public.automation_actions a
         WHERE a.key = 'send_webhook'
         ON CONFLICT DO NOTHING;`,
        { transaction }
      );

      // ========================================
      // TENANT SCHEMAS - Organization-Specific Data
      // ========================================

      // Get all organizations to create tenant-specific tables
      const organizations = await queryInterface.sequelize.query(
        `SELECT id FROM public.organizations;`,
        { transaction, type: Sequelize.QueryTypes.SELECT }
      );

      // For each organization, create webhook tables in their tenant schema
      for (let organization of organizations) {
        const tenantHash = getTenantHash(organization.id);

        // Create webhook_integrations table in tenant schema
        await queryInterface.sequelize.query(
          `CREATE TABLE "${tenantHash}".webhook_integrations (
            id SERIAL PRIMARY KEY,
            organization_id INTEGER REFERENCES public.organizations(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            platform_type TEXT NOT NULL,
            url TEXT NOT NULL,
            url_iv TEXT,
            http_method TEXT NOT NULL DEFAULT 'POST',
            auth_type TEXT NOT NULL DEFAULT 'None',
            auth_config TEXT,
            auth_config_iv TEXT,
            headers JSONB DEFAULT '{}',
            body_template JSONB DEFAULT '{}',
            entity_type TEXT NOT NULL,
            entity_mapping JSONB DEFAULT '{}',
            is_active BOOLEAN DEFAULT TRUE,
            retry_enabled BOOLEAN DEFAULT TRUE,
            max_retries INTEGER DEFAULT 3,
            retry_delay_seconds INTEGER DEFAULT 60,
            timeout_seconds INTEGER DEFAULT 30,
            created_by INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          );`,
          { transaction }
        );

        // Create indexes for webhook_integrations
        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_integrations_org_id ON "${tenantHash}".webhook_integrations(organization_id);`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_integrations_entity_type ON "${tenantHash}".webhook_integrations(entity_type);`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_integrations_platform ON "${tenantHash}".webhook_integrations(platform_type);`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_integrations_active ON "${tenantHash}".webhook_integrations(is_active);`,
          { transaction }
        );

        // Create webhook_execution_logs table in tenant schema
        await queryInterface.sequelize.query(
          `CREATE TABLE "${tenantHash}".webhook_execution_logs (
            id SERIAL PRIMARY KEY,
            webhook_integration_id INTEGER REFERENCES "${tenantHash}".webhook_integrations(id) ON DELETE CASCADE,
            automation_id INTEGER REFERENCES "${tenantHash}".automations(id) ON DELETE SET NULL,
            entity_type TEXT NOT NULL,
            entity_id INTEGER NOT NULL,
            trigger_event TEXT NOT NULL,
            request_url TEXT,
            request_method TEXT,
            request_headers JSONB,
            request_payload JSONB,
            response_status INTEGER,
            response_body JSONB,
            execution_status TEXT NOT NULL,
            error_message TEXT,
            execution_time_ms INTEGER,
            retry_count INTEGER DEFAULT 0,
            next_retry_at TIMESTAMP,
            executed_at TIMESTAMP,
            created_at TIMESTAMP DEFAULT NOW()
          );`,
          { transaction }
        );

        // Create indexes for webhook_execution_logs
        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_logs_webhook_id ON "${tenantHash}".webhook_execution_logs(webhook_integration_id);`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_logs_entity ON "${tenantHash}".webhook_execution_logs(entity_type, entity_id);`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_logs_status ON "${tenantHash}".webhook_execution_logs(execution_status);`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_logs_retry ON "${tenantHash}".webhook_execution_logs(next_retry_at) WHERE execution_status = 'Retrying';`,
          { transaction }
        );

        await queryInterface.sequelize.query(
          `CREATE INDEX idx_${tenantHash}_webhook_logs_created ON "${tenantHash}".webhook_execution_logs(created_at DESC);`,
          { transaction }
        );
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      console.error('Migration failed:', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Get all organizations to drop tenant-specific tables
      const organizations = await queryInterface.sequelize.query(
        `SELECT id FROM public.organizations;`,
        { transaction, type: Sequelize.QueryTypes.SELECT }
      );

      // Drop tenant-specific tables
      for (let organization of organizations) {
        const tenantHash = getTenantHash(organization.id);

        // Drop webhook_execution_logs table
        await queryInterface.sequelize.query(
          `DROP TABLE IF EXISTS "${tenantHash}".webhook_execution_logs CASCADE;`,
          { transaction }
        );

        // Drop webhook_integrations table
        await queryInterface.sequelize.query(
          `DROP TABLE IF EXISTS "${tenantHash}".webhook_integrations CASCADE;`,
          { transaction }
        );
      }

      // Remove send_webhook action from automation_triggers_actions
      await queryInterface.sequelize.query(
        `DELETE FROM public.automation_triggers_actions
         WHERE action_id = (SELECT id FROM public.automation_actions WHERE key = 'send_webhook');`,
        { transaction }
      );

      // Remove send_webhook action
      await queryInterface.sequelize.query(
        `DELETE FROM public.automation_actions WHERE key = 'send_webhook';`,
        { transaction }
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      console.error('Migration rollback failed:', error);
      throw error;
    }
  }
};
