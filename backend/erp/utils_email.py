import json
import os
import urllib.error
import urllib.request


def send_otp_email(to_email: str, otp_code: str, purpose: str = 'Login') -> tuple[bool, str]:
    """Send a 6-digit OTP email via Resend REST API using RESEND_API_KEY."""
    api_key = os.environ.get('RESEND_API_KEY', '').strip()
    from_email = os.environ.get('RESEND_FROM_EMAIL', 'DripCare <onboarding@resend.dev>').strip()

    if not api_key:
        # Local dev fallback when RESEND_API_KEY is not configured
        print(f'[DripCare OTP] Purpose={purpose} To={to_email} Code={otp_code}')
        return False, 'RESEND_API_KEY is not set on server.'

    subject = f'DripCare {purpose} OTP: {otp_code}'
    html_body = f"""
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E5EBE6; border-radius: 14px; background: #FFFFFF;">
      <div style="background: #123B2A; color: #FFFFFF; padding: 16px 20px; border-radius: 10px; margin-bottom: 20px;">
        <h2 style="margin: 0; font-size: 18px; color: #A3D977;">DripCare ERP</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #E5EBE6;">Smart Irrigation. Smarter Management.</p>
      </div>
      <p style="font-size: 14px; color: #1B2B22; margin: 0 0 12px;">
        Use the verification code below for <strong>{purpose}</strong>:
      </p>
      <div style="background: #EBF7F1; border: 1px solid #BDE5CF; border-radius: 10px; padding: 16px; text-align: center; margin: 16px 0;">
        <span style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #123B2A; font-family: monospace;">
          {otp_code}
        </span>
      </div>
      <p style="font-size: 12px; color: #718078; margin: 0;">
        This OTP is valid for 10 minutes. Do not share this code with anyone.
      </p>
    </div>
    """

    payload = json.dumps({
        'from': from_email,
        'to': [to_email],
        'subject': subject,
        'html': html_body,
    }).encode('utf-8')

    req = urllib.request.Request(
        'https://api.resend.com/emails',
        data=payload,
        headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json',
            'User-Agent': 'DripCare-ERP/1.0',
        },
        method='POST',
    )

    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            if 200 <= resp.status < 300:
                return True, 'OTP sent successfully.'
            return False, f'Resend returned status {resp.status}'
    except urllib.error.HTTPError as exc:
        body = exc.read().decode('utf-8', errors='ignore')
        try:
            err_json = json.loads(body)
            msg = err_json.get('message') or err_json.get('name') or body
        except Exception:
            msg = body or str(exc)
        return False, f'Resend error ({exc.code}): {msg}'
    except Exception as exc:
        return False, f'Email delivery error: {exc}'
