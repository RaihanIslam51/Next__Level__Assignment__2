"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteIssueService = exports.updateIssueService = exports.getRawIssueByIdService = exports.getIssueByIdService = exports.getIssuesService = exports.createIssueService = void 0;
const db_1 = require("../../config/db");
const createIssueService = async (issueData, reporterId) => {
    const { title, description, type } = issueData;
    const query = `
        INSERT INTO issues (title, description, type, reporter_id)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `;
    const values = [title, description, type, reporterId];
    const result = await db_1.pool.query(query, values);
    return result.rows[0];
};
exports.createIssueService = createIssueService;
const getIssuesService = async (filters) => {
    let queryStr = `SELECT * FROM issues`;
    const conditions = [];
    const values = [];
    let paramIndex = 1;
    if (filters.type) {
        conditions.push(`type = $${paramIndex++}`);
        values.push(filters.type);
    }
    if (filters.status) {
        conditions.push(`status = $${paramIndex++}`);
        values.push(filters.status);
    }
    if (conditions.length > 0) {
        queryStr += ` WHERE ` + conditions.join(' AND ');
    }
    if (filters.sort === 'oldest') {
        queryStr += ` ORDER BY created_at ASC`;
    }
    else {
        queryStr += ` ORDER BY created_at DESC`; // Default to newest
    }
    const issuesResult = await db_1.pool.query(queryStr, values);
    const issues = issuesResult.rows;
    if (issues.length === 0)
        return [];
    // Fetch reporters without JOIN
    const reporterIds = [...new Set(issues.map(issue => issue.reporter_id))];
    // Create parameterized placeholders for IN clause: ($1, $2, ...)
    const inPlaceholders = reporterIds.map((_, i) => `$${i + 1}`).join(', ');
    const userQueryStr = `SELECT id, name, role FROM users WHERE id IN (${inPlaceholders})`;
    const usersResult = await db_1.pool.query(userQueryStr, reporterIds);
    const usersMap = new Map();
    usersResult.rows.forEach(user => usersMap.set(user.id, user));
    // Map reporters back to issues
    const formattedIssues = issues.map(issue => {
        const { reporter_id, ...issueData } = issue;
        return {
            ...issueData,
            reporter: usersMap.get(reporter_id) || null
        };
    });
    return formattedIssues;
};
exports.getIssuesService = getIssuesService;
const getIssueByIdService = async (id) => {
    const issueResult = await db_1.pool.query(`SELECT * FROM issues WHERE id = $1`, [id]);
    if (issueResult.rows.length === 0)
        return null;
    const issue = issueResult.rows[0];
    const userResult = await db_1.pool.query(`SELECT id, name, role FROM users WHERE id = $1`, [issue.reporter_id]);
    const reporter = userResult.rows[0] || null;
    const { reporter_id, ...issueData } = issue;
    return { ...issueData, reporter };
};
exports.getIssueByIdService = getIssueByIdService;
const getRawIssueByIdService = async (id) => {
    const result = await db_1.pool.query(`SELECT * FROM issues WHERE id = $1`, [id]);
    return result.rows[0] || null;
};
exports.getRawIssueByIdService = getRawIssueByIdService;
const updateIssueService = async (id, updateData) => {
    const { title, description, type, status } = updateData;
    const fields = [];
    const values = [];
    let paramIndex = 1;
    if (title !== undefined) {
        fields.push(`title = $${paramIndex++}`);
        values.push(title);
    }
    if (description !== undefined) {
        fields.push(`description = $${paramIndex++}`);
        values.push(description);
    }
    if (type !== undefined) {
        fields.push(`type = $${paramIndex++}`);
        values.push(type);
    }
    if (status !== undefined) {
        fields.push(`status = $${paramIndex++}`);
        values.push(status);
    }
    if (fields.length === 0) {
        return null; // Nothing to update
    }
    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    const query = `
        UPDATE issues
        SET ${fields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
    `;
    values.push(id);
    const result = await db_1.pool.query(query, values);
    return result.rows[0];
};
exports.updateIssueService = updateIssueService;
const deleteIssueService = async (id) => {
    const result = await db_1.pool.query(`DELETE FROM issues WHERE id = $1 RETURNING id`, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
};
exports.deleteIssueService = deleteIssueService;
