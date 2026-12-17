const express = require("express");
const axios = require("axios");

const router = express.Router();

const LANGUAGE_IDS = {
    javascript: 63,
    python: 71,
    java: 62,
    c: 50
};

router.post("/", async (req, res) => {

    try {

        const { language, code, stdin = "" } = req.body;

        if (!language || !code) {
            return res.status(400).json({
                success: false,
                message: "Language and code are required"
            });
        }

        const languageId = LANGUAGE_IDS[language];

        if (!languageId) {
            return res.status(400).json({
                success: false,
                message: "Unsupported programming language"
            });
        }

        const baseURL =
            process.env.JUDGE0_API_URL || "https://ce.judge0.com";

        // Submit code
        const submission = await axios.post(
            `${baseURL}/submissions?base64_encoded=false&wait=false`,
            {
                source_code: code,
                language_id: languageId,
                stdin: stdin
            },
            {
                headers: {
                    "Content-Type": "application/json"
                },
                timeout: 15000
            }
        );

        const token = submission.data.token;

        if (!token) {
            throw new Error("Submission token not received");
        }

        // Get execution result
        let result;

        for (let i = 0; i < 20; i++) {

            await new Promise(resolve =>
                setTimeout(resolve, 1000)
            );

            const response = await axios.get(
                `${baseURL}/submissions/${token}?base64_encoded=false`,
                { timeout: 15000 }
            );

            result = response.data;

            if (result.status && result.status.id > 2) {
                break;
            }

        }

        if (!result || !result.status || result.status.id <= 2) {
            return res.status(408).json({
                success: false,
                message: "Execution timed out. Please try again."
            });
        }

        res.json({
            success: true,
            output: result.stdout || "",
            stderr: result.stderr || "",
            compile_output: result.compile_output || "",
            message: result.message || "",
            status: result.status.description
        });

    } catch (error) {

        console.error("Execution Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Code execution failed"
        });

    }

});

module.exports = router;