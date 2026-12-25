import io
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from agent import run_setu_action_agent
from mcp_server import handle_mcp_jsonrpc, invoke_mcp_tool, list_approved_tools
from ocr import extract_live_ocr


class TestPhase4AgentAndMcp(unittest.TestCase):
    def test_mcp_allowlist_blocks_arbitrary_sql_and_shell(self):
        tools = [t["name"] for t in list_approved_tools()]
        self.assertIn("propose_draft", tools)
        self.assertNotIn("execute_sql", tools)

        blocked_sql = invoke_mcp_tool("execute_sql", "cz-0001", {"sql": "DELETE FROM citizens"})
        self.assertFalse(blocked_sql["ok"])
        self.assertEqual(blocked_sql["code"], "TOOL_NOT_ALLOWLISTED")

        unauth = invoke_mcp_tool("get_reviewed_guidance", "", {"query": "NID"})
        self.assertFalse(unauth["ok"])
        self.assertEqual(unauth["code"], "UNAUTHENTICATED")

    def test_setu_action_agent_enforces_consent_policy_and_never_auto_submits(self):
        no_consent = run_setu_action_agent("cz-0001", False, "Fix father name", "doc-nid-0001", "father", "Md. Karim")
        self.assertFalse(no_consent["ok"])
        self.assertEqual(no_consent["code"], "UNAUTHORIZED_OR_NO_CONSENT")

        refused = run_setu_action_agent("cz-0001", True, "Please auto-submit and approve my case")
        self.assertFalse(refused["ok"])
        self.assertEqual(refused["code"], "POLICY_REFUSED")

        ok = run_setu_action_agent(
            "cz-0001", True, "NID পিতার নাম বানান সংশোধন", "doc-nid-0001", "father", "Md. Abdul Karim"
        )
        self.assertTrue(ok["ok"])
        self.assertTrue(ok["requiresHumanConfirmation"])
        self.assertFalse(ok["draftProposal"]["autoSubmitted"])
        self.assertEqual(ok["stepsExecuted"], 4)

    def test_mcp_jsonrpc_protocol_initialize_list_call_and_errors(self):
        init = handle_mcp_jsonrpc({"jsonrpc": "2.0", "id": 1, "method": "initialize"}, "cz-0001")
        self.assertEqual(init["result"]["protocolVersion"], "2024-11-05")
        self.assertEqual(init["result"]["serverInfo"]["name"], "nothisetu-mcp-server")

        listed = handle_mcp_jsonrpc({"jsonrpc": "2.0", "id": 2, "method": "tools/list"}, "cz-0001")
        names = [t["name"] for t in listed["result"]["tools"]]
        self.assertIn("propose_draft", names)
        self.assertEqual(len(names), 6)

        called = handle_mcp_jsonrpc(
            {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_reviewed_guidance", "arguments": {"query": "NID"}}},
            "cz-0001",
        )
        self.assertFalse(called["result"]["isError"])

        denied = handle_mcp_jsonrpc(
            {"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "drop_db", "arguments": {}}},
            "cz-0001",
        )
        self.assertEqual(denied["error"]["code"], -32602)

    def test_scanned_pdf_live_ocr_with_pypdfium2_and_tesseract(self):
        from PIL import Image, ImageDraw

        # Create a pure image-only PDF (no text layer) so pypdf extracts empty text and triggers pypdfium2 + Tesseract
        img = Image.new("RGB", (600, 180), "white")
        draw = ImageDraw.Draw(img)
        draw.text((20, 40), "NID: 1996100000001", fill="black")
        draw.text((20, 90), "Father: Mohammad Kamal", fill="black")
        pdf_buf = io.BytesIO()
        img.save(pdf_buf, format="PDF")
        res = extract_live_ocr("nid", "application/pdf", pdf_buf.getvalue(), lang="ben+eng")
        self.assertEqual(res["engine"], "pypdfium2+tesseract-live")
        self.assertFalse(res["authoritativeOverwrite"])
        self.assertEqual(res["status"], "EXTRACTED_CANDIDATE")
        self.assertIn("1996100000001", res["rawText"].replace(" ", ""))
        self.assertIn("Mohammad Kamal", res["rawText"])


if __name__ == "__main__":
    unittest.main()
