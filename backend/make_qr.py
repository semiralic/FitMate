"""Generiše QR kod za ulaz u teretanu: python make_qr.py  ->  gym_checkin_qr.png"""
import qrcode

from app.core.config import CHECKIN_CODE

qrcode.make(CHECKIN_CODE, box_size=14, border=4).save("gym_checkin_qr.png")
print("Sačuvano: gym_checkin_qr.png  (sadržaj:", CHECKIN_CODE + ")")
