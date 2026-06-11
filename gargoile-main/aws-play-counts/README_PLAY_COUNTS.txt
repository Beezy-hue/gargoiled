Gargoil Arcade AWS Play Counts

This build adds frontend support for:
- Total plays per game
- Your plays per game
- Local fallback counts when AWS is not connected yet
- A Stats API settings panel in the arcade toolbar

Frontend behavior:
- Every time a game launches, the arcade calls recordGamePlay().
- If an AWS API URL is saved, it sends POST {API_URL}/play.
- It reads GET {API_URL}/stats?gameId=...&userId=...
- If AWS fails or no API URL is saved, it uses localStorage counts.

AWS setup:
1. Create a DynamoDB table named GargoilStats.
   Partition key: PK (String)
   Sort key: SK (String)
2. Create a Lambda function with Node.js 20.x.
3. Use lambda-play-counts.mjs as the function code.
4. Set environment variable TABLE_NAME=GargoilStats.
5. Give Lambda permissions for dynamodb:GetItem and dynamodb:UpdateItem on the table.
6. Create an API Gateway HTTP API with routes:
   POST /play -> Lambda
   GET /stats -> Lambda
7. Copy the API invoke URL.
8. In the arcade, click Stats API, paste the URL, and save.

Data style:
PK: GAME#games-fnaf2-index-html
SK: GLOBAL
playCount: 1284

PK: USER#gargoil-random-id
SK: GAME#games-fnaf2-index-html
playCount: 7

Privacy:
- Uses a random anonymous browser ID stored in localStorage.
- No login, name, email, or IP tracking required.
