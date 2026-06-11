// Gargoil Math / Arcade play counts backend
// Runtime: Node.js 20.x
// AWS services: API Gateway HTTP API + Lambda + DynamoDB
// Required env var: TABLE_NAME = GargoilStats

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE_NAME = process.env.TABLE_NAME || "GargoilStats";

const headers = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type"
};

function json(statusCode, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

function cleanId(value) {
  return String(value || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "unknown";
}

async function getCount(pk, sk) {
  const result = await client.send(new GetCommand({ TableName: TABLE_NAME, Key: { PK: pk, SK: sk } }));
  return Number(result.Item?.playCount || 0);
}

async function incrementCount(pk, sk, extra = {}) {
  const result = await client.send(new UpdateCommand({
    TableName: TABLE_NAME,
    Key: { PK: pk, SK: sk },
    UpdateExpression: "ADD playCount :one SET lastPlayedAt = :now, updatedAt = :now, gameName = if_not_exists(gameName, :gameName), gamePath = if_not_exists(gamePath, :gamePath)",
    ExpressionAttributeValues: {
      ":one": 1,
      ":now": new Date().toISOString(),
      ":gameName": extra.gameName || "",
      ":gamePath": extra.gamePath || ""
    },
    ReturnValues: "ALL_NEW"
  }));
  return Number(result.Attributes?.playCount || 0);
}

export const handler = async (event) => {
  try {
    const method = event.requestContext?.http?.method || event.httpMethod || "GET";
    const path = event.rawPath || event.path || "/";
    if (method === "OPTIONS") return json(200, { ok: true });

    if (method === "POST" && path.endsWith("/play")) {
      const body = JSON.parse(event.body || "{}");
      const gameId = cleanId(body.gameId || body.gamePath || body.gameName);
      const userId = cleanId(body.userId || "anonymous");
      const gameName = String(body.gameName || gameId).slice(0, 160);
      const gamePath = String(body.gamePath || "").slice(0, 500);
      const totalPlays = await incrementCount(`GAME#${gameId}`, "GLOBAL", { gameName, gamePath });
      const yourPlays = await incrementCount(`USER#${userId}`, `GAME#${gameId}`, { gameName, gamePath });
      return json(200, { ok: true, gameId, totalPlays, yourPlays });
    }

    if (method === "GET" && path.endsWith("/stats")) {
      const qs = event.queryStringParameters || {};
      const gameId = cleanId(qs.gameId);
      const userId = cleanId(qs.userId || "anonymous");
      const totalPlays = await getCount(`GAME#${gameId}`, "GLOBAL");
      const yourPlays = await getCount(`USER#${userId}`, `GAME#${gameId}`);
      return json(200, { ok: true, gameId, totalPlays, yourPlays });
    }

    return json(404, { ok: false, error: "Not found" });
  } catch (error) {
    console.error(error);
    return json(500, { ok: false, error: error.message || "Server error" });
  }
};
