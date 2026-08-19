import os
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from supabase import create_client, Client
from app.core.config import settings

class HISRepository:
    def __init__(self):
        url: str = settings.SUPABASE_URL
        key: str = settings.SUPABASE_KEY
        self.supabase: Optional[Client] = None
        if url and key:
            try:
                self.supabase = create_client(url, key)
            except Exception as e:
                print(f"[HISRepository] Supabase client init warning: {e}")
        
        # Local in-memory cache initialized as fallback if network fails
        self._local_inventory: List[Dict[str, Any]] = []
        self._local_donations: List[Dict[str, Any]] = []
        self._local_requests: List[Dict[str, Any]] = []
        self._local_transactions: List[Dict[str, Any]] = []
        self._local_exchange: List[Dict[str, Any]] = []
        self._local_settings: Dict[str, Any] = {}
        
        self._seed_default_data()

    def _seed_default_data(self):
        """Seed initial realistic operational data (50 units, 14 patient requests, 12 transactions) into memory."""
        today = datetime.now()
        blood_types = ["O-NEG", "O-POS", "A-NEG", "A-POS", "B-NEG", "B-POS", "AB-NEG", "AB-POS"]
        components = ["RBC", "PLATELETS", "PLASMA", "CRYO"]
        locations = ["Fridge A-01", "Fridge A-02", "Fridge B-01", "Fridge B-02", "Fridge B-03", "Agitator C-01", "Freezer D-01", "Freezer D-02"]

        inventory = []
        for i in range(1, 51):
            unit_id = f"UNIT-{900 + i}"
            barcode = f"BAR-90{(800 + i * 17) % 1000:03d}"
            b_type = blood_types[i % len(blood_types)]
            comp = components[i % len(components)]

            if comp in ["PLASMA", "CRYO"]:
                days_left = 300 + (i * 7) % 60
                status = "FROZEN"
            elif i % 7 == 0:
                days_left = 3
                status = "CRITICAL EXPIRY"
            elif i % 5 == 0:
                days_left = 5
                status = "NEAR EXPIRY"
            elif i % 11 == 0:
                days_left = 0
                status = "ISSUED"
            else:
                days_left = 12 + (i * 3) % 25
                status = "AVAILABLE"

            loc = locations[i % len(locations)]
            vol = "450 ml" if comp == "RBC" else ("250 ml" if comp == "PLATELETS" else "200 ml")
            coll_days = 35 - days_left if comp not in ["PLASMA", "CRYO"] else 30

            inventory.append({
                "id": unit_id,
                "barcode": barcode,
                "blood_type": b_type,
                "component": comp,
                "volume": vol,
                "collection_date": (today - timedelta(days=max(1, coll_days))).strftime("%Y-%m-%d"),
                "expiry_date": (today + timedelta(days=max(1, days_left))).strftime("%Y-%m-%d"),
                "days_left": max(1, days_left),
                "status": status,
                "location": loc,
                "notes": f"Batch {100 + i % 5} Operational Stock"
            })

        self._local_inventory = inventory

        self._local_donations = [
            { "id": "DON-801", "donor_id": "DNR-5512", "blood_type": "B-POS", "component": "RBC", "volume": "350 ml", "collection_date": (today - timedelta(days=1)).strftime("%Y-%m-%d"), "expiry_date": (today + timedelta(days=34)).strftime("%Y-%m-%d"), "location": "Donor Station 2", "barcode": "BAR-907823", "remarks": "Voluntary Blood Drive" },
            { "id": "DON-802", "donor_id": "DNR-9904", "blood_type": "O-NEG", "component": "RBC", "volume": "350 ml", "collection_date": (today - timedelta(days=2)).strftime("%Y-%m-%d"), "expiry_date": (today + timedelta(days=33)).strftime("%Y-%m-%d"), "location": "Donor Station 1", "barcode": "BAR-901842", "remarks": "Emergency Donor Call" }
        ]

        patient_names = [
            "Robert Garcia", "Elena Rostova", "Sophia Martinez", "Arjun Patel", 
            "Vikram Mehta", "Clara Chen", "David Miller", "Aisha Khan",
            "Michael Chang", "Sarah Jenkins", "Devansh Sharma", "Maria Santos",
            "James Wilson", "Ananya Rao"
        ]
        departments = [
            "Trauma ICU Bay 2", "Surgical OR-4", "Maternity Delivery Room 2",
            "Hematology ICU Bay 4", "Oncology Ward 3", "Cardiothoracic OR-2",
            "Cardiology OR-1", "Emergency Trauma Bay 1", "Pediatric ICU Bay 3",
            "Neurosurgery OR-3", "Emergency Room 4", "General Surgery OR-1",
            "Transplant Unit 2", "Burn Unit ICU"
        ]
        priorities = ["EMERGENCY", "HIGH", "EMERGENCY", "HIGH", "ROUTINE", "EMERGENCY", "HIGH"]

        requests = []
        for i, name in enumerate(patient_names):
            req_id = f"REQ-{401 + i}"
            pat_id = f"PAT-{(8800 + i * 13) % 1000:03d}"
            b_type = blood_types[i % len(blood_types)]
            units = 1 + (i % 3)
            dept = departments[i % len(departments)]
            prio = priorities[i % len(priorities)]
            status = "APPROVED" if i % 4 == 0 else "PENDING"
            time_str = f"{(9 + i % 4):02d}:{(10 + i * 7) % 50:02d} AM"

            requests.append({
                "id": req_id,
                "patient_id": pat_id,
                "patient_name": name,
                "blood_type": b_type,
                "units_requested": units,
                "department": dept,
                "priority": prio,
                "status": status,
                "requested_at": time_str
            })

        self._local_requests = requests

        transactions = []
        tx_types = ["DONATION_RECEIVED", "BLOOD_ISSUED", "UNIT_TRANSFERRED", "DONATION_RECEIVED", "BLOOD_ISSUED"]
        for i in range(1, 13):
            tx_id = f"TX-{100 + i}"
            tx_type = tx_types[i % len(tx_types)]
            unit_id = f"UNIT-{900 + i}"
            b_type = blood_types[i % len(blood_types)]
            operator = "Tech S. Miller" if i % 2 == 0 else "Nurse J. Vance"
            time_str = f"Today {(8 + i % 5):02d}:{(15 + i * 4) % 45:02d} AM"
            remarks = "Batch Processing Log" if tx_type == "DONATION_RECEIVED" else "Operational Audit Log"

            transactions.append({
                "id": tx_id,
                "type": tx_type,
                "unit_id": unit_id,
                "blood_type": b_type,
                "operator": operator,
                "timestamp": time_str,
                "remarks": remarks
            })

        self._local_transactions = transactions

        self._local_exchange = [
            { "id": "EX-1", "organization_name": "Apollo Trauma Hub", "blood_group": "O-NEG", "available_units": 15, "location": "Connaught Place, Delhi", "distance_km": 4.2, "cold_chain_status": "COMPLIANT (2.4°C)", "is_available": True },
            { "id": "EX-2", "organization_name": "St. Jude Regional Blood Bank", "blood_group": "A-NEG", "available_units": 8, "location": "Saket Sector 4, Delhi", "distance_km": 8.7, "cold_chain_status": "COMPLIANT (3.1°C)", "is_available": True },
            { "id": "EX-3", "organization_name": "City Care Hospital", "blood_group": "O-POS", "available_units": 22, "location": "Dwarka Sector 10, Delhi", "distance_km": 14.5, "cold_chain_status": "COMPLIANT (2.8°C)", "is_available": True },
            { "id": "EX-4", "organization_name": "AIIMS Emergency Blood Bank", "blood_group": "B-NEG", "available_units": 6, "location": "Ansari Nagar, Delhi", "distance_km": 6.1, "cold_chain_status": "COMPLIANT (2.2°C)", "is_available": True }
        ]

        self._local_settings = {
            "id": "default",
            "org_name": "Apollo Blood Centre",
            "org_type": "Hospital Blood Centre",
            "location": "Metro Wing A, New Delhi",
            "emergency_contact": "+91 98765 43210",
            "min_reserve_threshold": 10,
            "critical_threshold": 5,
            "forecast_horizon_days": 7,
            "expiry_threshold_days": 5,
            "api_key": "bb_live_9a8f2k4m1n",
            "integration_endpoint": "https://api.bloodbridge.ai/v1",
            "notification_email": "alerts@apolloblood.org",
            "notification_sms": "+91 98765 43210"
        }

        # Attempt to seed Supabase if connected
        if self.supabase:
            try:
                # 1. Inventory table
                try:
                    res_inv = self.supabase.table("his_inventory").select("id", count="exact").execute()
                    if res_inv.count == 0 or len(res_inv.data) == 0:
                        self.supabase.table("his_inventory").insert(self._local_inventory).execute()
                except Exception:
                    pass

                # 2. Donations table
                try:
                    res_don = self.supabase.table("his_donations").select("id", count="exact").execute()
                    if res_don.count == 0 or len(res_don.data) == 0:
                        self.supabase.table("his_donations").insert(self._local_donations).execute()
                except Exception:
                    pass

                # 3. Blood requests table
                try:
                    res_req = self.supabase.table("his_blood_requests").select("id", count="exact").execute()
                    if res_req.count == 0 or len(res_req.data) == 0:
                        self.supabase.table("his_blood_requests").insert(self._local_requests).execute()
                except Exception:
                    pass

                # 4. Transactions table
                try:
                    res_tx = self.supabase.table("his_transactions").select("id", count="exact").execute()
                    if res_tx.count == 0 or len(res_tx.data) == 0:
                        self.supabase.table("his_transactions").insert(self._local_transactions).execute()
                except Exception:
                    pass

                # 5. Exchange network table
                try:
                    res_ex = self.supabase.table("exchange_network").select("id", count="exact").execute()
                    if res_ex.count == 0 or len(res_ex.data) == 0:
                        self.supabase.table("exchange_network").insert(self._local_exchange).execute()
                except Exception:
                    pass

                # 6. Settings table
                try:
                    res_st = self.supabase.table("organization_settings").select("id", count="exact").execute()
                    if res_st.count == 0 or len(res_st.data) == 0:
                        self.supabase.table("organization_settings").insert([self._local_settings]).execute()
                except Exception:
                    pass

            except Exception:
                pass

    # ================= INVENTORY CRUD =================
    def get_inventory(self) -> List[Dict[str, Any]]:
        if self.supabase:
            try:
                res = self.supabase.table("his_inventory").select("*").order("created_at", desc=True).execute()
                if res.data is not None and len(res.data) > 0:
                    return res.data
                elif res.data is not None and len(res.data) == 0:
                    try:
                        self.supabase.table("his_inventory").insert(self._local_inventory).execute()
                    except Exception:
                        pass
                    return self._local_inventory
            except Exception:
                pass
        return self._local_inventory

    def create_inventory_unit(self, unit: Dict[str, Any]) -> Dict[str, Any]:
        if not unit.get("id"):
            unit["id"] = f"UNIT-{int(datetime.now().timestamp() * 1000) % 100000}"
        
        self._local_inventory.insert(0, unit)
        if self.supabase:
            try:
                res = self.supabase.table("his_inventory").insert(unit).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception:
                pass
        return unit

    def update_inventory_unit(self, unit_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        for i, item in enumerate(self._local_inventory):
            if item["id"] == unit_id:
                self._local_inventory[i].update(updates)
                break
        
        if self.supabase:
            try:
                res = self.supabase.table("his_inventory").update(updates).eq("id", unit_id).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception:
                pass
        
        return next((item for item in self._local_inventory if item["id"] == unit_id), updates)

    def delete_inventory_unit(self, unit_id: str) -> bool:
        self._local_inventory = [item for item in self._local_inventory if item["id"] != unit_id]
        if self.supabase:
            try:
                self.supabase.table("his_inventory").delete().eq("id", unit_id).execute()
            except Exception:
                pass
        return True

    # ================= DONATIONS CRUD =================
    def get_donations(self) -> List[Dict[str, Any]]:
        if self.supabase:
            try:
                res = self.supabase.table("his_donations").select("*").order("created_at", desc=True).execute()
                if res.data is not None and len(res.data) > 0:
                    return res.data
            except Exception:
                pass
        return self._local_donations

    def register_donation(self, donation: Dict[str, Any]) -> Dict[str, Any]:
        if not donation.get("id"):
            donation["id"] = f"DON-{int(datetime.now().timestamp() * 1000) % 100000}"
        
        # Automatically generate inventory unit & transaction
        today = datetime.now()
        unit_id = f"UNIT-{int(datetime.now().timestamp() * 1000) % 100000}"
        new_unit = {
            "id": unit_id,
            "barcode": donation.get("barcode", f"BAR-{int(datetime.now().timestamp() * 1000) % 100000}"),
            "blood_type": donation["blood_type"],
            "component": donation.get("component", "RBC"),
            "volume": donation.get("volume", "350 ml"),
            "collection_date": donation.get("collection_date", today.strftime("%Y-%m-%d")),
            "expiry_date": donation.get("expiry_date", (today + timedelta(days=35)).strftime("%Y-%m-%d")),
            "days_left": 35,
            "status": donation.get("status", "AVAILABLE"),
            "location": donation.get("location", "Donor Processing Bay"),
            "notes": f"Donation {donation['id']} - Donor {donation.get('donor_id', 'DNR-NEW')}"
        }

        self.create_inventory_unit(new_unit)
        self.log_transaction("DONATION_RECEIVED", unit_id, donation["blood_type"], f"Donation registered for donor {donation.get('donor_id', 'DNR-NEW')}")

        self._local_donations.insert(0, donation)
        if self.supabase:
            try:
                res = self.supabase.table("his_donations").insert(donation).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception:
                pass

        return donation

    # ================= BLOOD REQUESTS CRUD =================
    def get_requests(self) -> List[Dict[str, Any]]:
        if self.supabase:
            try:
                res = self.supabase.table("his_blood_requests").select("*").order("created_at", desc=True).execute()
                if res.data is not None and len(res.data) > 0:
                    return res.data
                elif res.data is not None and len(res.data) == 0:
                    try:
                        self.supabase.table("his_blood_requests").insert(self._local_requests).execute()
                    except Exception:
                        pass
                    return self._local_requests
            except Exception:
                pass
        return self._local_requests

    def create_request(self, req: Dict[str, Any]) -> Dict[str, Any]:
        if not req.get("id"):
            req["id"] = f"REQ-{int(datetime.now().timestamp() * 1000) % 100000}"
        if not req.get("status"):
            req["status"] = "PENDING"
        if not req.get("requested_at"):
            req["requested_at"] = datetime.now().strftime("%I:%M %p")

        self._local_requests.insert(0, req)
        if self.supabase:
            try:
                res = self.supabase.table("his_blood_requests").insert(req).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception:
                pass
        return req

    def update_request_status(self, request_id: str, new_status: str) -> Dict[str, Any]:
        target_req = None
        for i, item in enumerate(self._local_requests):
            if item["id"] == request_id:
                self._local_requests[i]["status"] = new_status
                target_req = self._local_requests[i]
                break

        if target_req and new_status == "ISSUED":
            # Find an available matching unit and mark it ISSUED
            inventory = self.get_inventory()
            matching_unit = next((u for u in inventory if u["blood_type"] == target_req["blood_type"] and u["status"] in ["AVAILABLE", "NEAR EXPIRY", "CRITICAL EXPIRY"]), None)
            if matching_unit:
                self.update_inventory_unit(matching_unit["id"], {"status": "ISSUED"})
                self.log_transaction("BLOOD_ISSUED", matching_unit["id"], target_req["blood_type"], f"Issued to {target_req['patient_name']} ({target_req['department']})")

        if self.supabase:
            try:
                res = self.supabase.table("his_blood_requests").update({"status": new_status}).eq("id", request_id).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception:
                pass

        return target_req or {"id": request_id, "status": new_status}

    # ================= TRANSACTIONS CRUD =================
    def get_transactions(self) -> List[Dict[str, Any]]:
        if self.supabase:
            try:
                res = self.supabase.table("his_transactions").select("*").order("created_at", desc=True).execute()
                if res.data is not None and len(res.data) > 0:
                    return res.data
            except Exception:
                pass
        return self._local_transactions

    def log_transaction(self, tx_type: str, unit_id: str, blood_type: str, remarks: str, operator: str = "Tech S. Miller") -> Dict[str, Any]:
        tx = {
            "id": f"TX-{int(datetime.now().timestamp() * 1000) % 100000}",
            "type": tx_type,
            "unit_id": unit_id,
            "blood_type": blood_type,
            "operator": operator,
            "timestamp": f"Today {datetime.now().strftime('%I:%M %p')}",
            "remarks": remarks
        }
        self._local_transactions.insert(0, tx)
        if self.supabase:
            try:
                self.supabase.table("his_transactions").insert(tx).execute()
            except Exception:
                pass
        return tx

    # ================= EXCHANGE NETWORK CRUD =================
    def get_exchange_network(self) -> List[Dict[str, Any]]:
        if self.supabase:
            try:
                res = self.supabase.table("exchange_network").select("*").eq("is_available", True).execute()
                if res.data is not None and len(res.data) > 0:
                    return res.data
            except Exception:
                pass
        return self._local_exchange

    # ================= ORGANIZATION SETTINGS =================
    def get_settings(self) -> Dict[str, Any]:
        if self.supabase:
            try:
                res = self.supabase.table("organization_settings").select("*").execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
                else:
                    try:
                        self.supabase.table("organization_settings").insert([self._local_settings]).execute()
                    except Exception:
                        pass
                    return self._local_settings
            except Exception:
                pass
        return self._local_settings

    def update_settings(self, updates: Dict[str, Any]) -> Dict[str, Any]:
        self._local_settings.update(updates)
        if self.supabase:
            try:
                res = self.supabase.table("organization_settings").upsert({ "id": "default", **self._local_settings }).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception:
                pass
        return self._local_settings

# Global instance singleton
his_repository = HISRepository()
