"""Generate Smart_Electrical_Fault_Detector_RAG_Database.xlsx with 1000+ entries."""
import random
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

random.seed(42)

BRANDS = ["Samsung", "LG", "Haier", "Sony", "Panasonic", "Philips", "TCL", "Hisense"]

BRAND_PREFIXES = {
    "Samsung": "SA", "LG": "LG", "Haier": "HR", "Sony": "SN",
    "Panasonic": "PN", "Philips": "PH", "TCL": "TC", "Hisense": "HS"
}

CATEGORIES = {
    "Television": {
        "faults": [
            ("Screen flickering intermittently", "LED Backlight Array", "1. Power off the TV and unplug for 60 seconds\n2. Check HDMI cable connections\n3. Navigate to Settings > Picture > Backlight and reduce to 80%\n4. If flickering persists, the LED driver board may need replacement\n5. Contact authorized service center for backlight array inspection", "Medium Risk", 92),
            ("No picture but sound works", "T-Con Board", "1. Unplug TV for 2 minutes to reset\n2. Try different input sources (HDMI, USB)\n3. Shine a flashlight on screen - if faint image visible, backlight has failed\n4. Check T-Con board ribbon cables for loose connections\n5. T-Con board replacement required if cables are secure", "Low Risk", 94),
            ("TV turns off randomly", "Power Supply Board", "1. Check power outlet with another device\n2. Disable sleep timer and eco mode in settings\n3. Check for overheating - ensure ventilation gaps around TV\n4. Inspect capacitors on power supply board for bulging\n5. Replace power supply board if capacitors are damaged", "Medium Risk", 89),
            ("No signal on HDMI port", "HDMI Controller IC", "1. Try a different HDMI cable\n2. Test with another HDMI port on the TV\n3. Power cycle both TV and source device\n4. Reset TV to factory settings\n5. If no ports work, HDMI controller IC on main board is faulty", "Low Risk", 91),
            ("Vertical or horizontal lines on screen", "LCD Panel / T-Con Board", "1. Gently press on the bezel near the lines\n2. Check ribbon cable connections at the panel\n3. If lines disappear with pressure, re-seat the ribbon cables\n4. Run a panel self-test from the service menu\n5. Panel replacement needed if lines persist", "Low Risk", 87),
            ("TV won't turn on at all", "Main Power Supply Unit", "1. Check if the standby LED is on\n2. Try a different power outlet\n3. Unplug for 30 seconds and hold power button for 10 seconds\n4. Listen for clicking from the power board\n5. Inspect fuse and voltage regulator on the power board", "High Risk", 95),
            ("Distorted or no audio", "Audio Amplifier IC", "1. Check volume and mute settings\n2. Test with external speakers or soundbar\n3. Reset audio settings to default\n4. Check speaker wire connections internally\n5. Audio amplifier IC or speaker driver may need replacement", "Low Risk", 88),
            ("Smart TV apps crashing", "System Memory / Main SoC", "1. Clear app cache: Settings > Apps > Select App > Clear Cache\n2. Uninstall and reinstall the problematic app\n3. Check for firmware updates\n4. Factory reset the TV\n5. If persists, main board SoC or memory chip may be failing", "Low Risk", 86),
            ("Remote control not responding", "IR Receiver Module", "1. Replace remote batteries\n2. Test remote with phone camera to check IR signal\n3. Clean the IR receiver on the TV\n4. Try the TV's physical buttons\n5. Replace IR receiver module or use the mobile app as remote", "Low Risk", 93),
            ("Color distortion or tinting", "Color Processing Unit", "1. Reset picture settings to default\n2. Check input cable connections\n3. Disable any color enhancement modes\n4. Run a color calibration test pattern\n5. Main board color processing unit may need replacement", "Low Risk", 85),
        ],
        "models": lambda pfx: [f"{pfx}-TV{random.randint(1000,9999)}" for _ in range(5)]
    },
    "Washing Machine": {
        "faults": [
            ("Machine not spinning", "Inverter Motor", "1. Check if the load is unbalanced - redistribute clothes\n2. Ensure the lid/door is fully closed\n3. Run a drain cycle first, then try spin\n4. Check the drive belt for wear or breakage\n5. Test the inverter motor with a multimeter\n6. Replace inverter motor if no continuity detected", "Medium Risk", 91),
            ("Water not draining", "Drain Pump Assembly", "1. Check and clean the drain filter\n2. Inspect the drain hose for kinks or blockages\n3. Run a manual drain cycle\n4. Listen for the drain pump - buzzing means blockage\n5. Remove and clean the drain pump impeller\n6. Replace drain pump if motor has failed", "Low Risk", 93),
            ("Excessive vibration during spin", "Shock Absorber / Suspension", "1. Level the machine using adjustable feet\n2. Check that transit bolts have been removed\n3. Ensure the load is balanced\n4. Inspect shock absorbers for leaking fluid\n5. Replace worn shock absorbers or suspension springs", "Low Risk", 88),
            ("Door won't lock", "Door Lock Actuator", "1. Check for obstructions in the door seal\n2. Clean the door latch mechanism\n3. Inspect the door lock wiring harness\n4. Test the door lock actuator with a multimeter\n5. Replace the door lock assembly", "Low Risk", 90),
            ("Water leaking from bottom", "Water Inlet Valve / Door Seal", "1. Check the door seal for tears or debris\n2. Inspect water inlet hoses for cracks\n3. Examine the detergent dispenser for blockages\n4. Check the drain pump housing for cracks\n5. Replace damaged seal or inlet valve", "Medium Risk", 92),
            ("Error code displayed", "Control Board PCB", "1. Note the exact error code\n2. Power off for 5 minutes to reset\n3. Check if the error corresponds to a sensor fault\n4. Inspect wiring harness connections to the control board\n5. Control board PCB may need reprogramming or replacement", "Low Risk", 87),
            ("Machine fills but won't start", "Pressure Switch / Water Level Sensor", "1. Check that the door is properly locked\n2. Inspect the pressure switch hose for blockages\n3. Clean the pressure switch hose with warm water\n4. Test the pressure switch with a multimeter\n5. Replace the pressure switch if defective", "Low Risk", 89),
            ("Burning smell during operation", "Drive Motor Winding", "1. STOP the machine immediately\n2. Unplug from power source\n3. Check the drive belt for friction burns\n4. Inspect the motor for overheating signs\n5. A burnt motor winding requires professional replacement", "High Risk", 96),
            ("Clothes not getting clean", "Agitator / Pulsator Mechanism", "1. Check water temperature settings\n2. Clean the detergent dispenser drawer\n3. Run a drum cleaning cycle with vinegar\n4. Inspect the agitator or pulsator for wear\n5. Replace agitator fins if worn down", "Low Risk", 84),
            ("Machine making grinding noise", "Drum Bearing Assembly", "1. Check for foreign objects in the drum\n2. Spin the drum by hand and listen for grinding\n3. Check the drum spider arm for cracks\n4. Inspect the drum bearing for wear\n5. Bearing replacement is required - professional service needed", "Medium Risk", 91),
        ],
        "models": lambda pfx: [f"{pfx}-WM{random.randint(1000,9999)}" for _ in range(5)]
    },
    "Refrigerator": {
        "faults": [
            ("Fridge not cooling", "Compressor Unit", "1. Check thermostat settings (should be 3-5°C)\n2. Clean dust from condenser coils at the back\n3. Ensure vents inside are not blocked by food\n4. Listen for compressor running - if silent, compressor may be faulty\n5. Check start relay and overload protector\n6. Compressor replacement required if seized", "Medium Risk", 94),
            ("Excessive frost buildup", "Defrost Heater Assembly", "1. Check if the defrost timer is working\n2. Inspect the defrost heater element for continuity\n3. Test the defrost thermostat\n4. Check the evaporator fan for ice blockage\n5. Replace defrost heater assembly if no continuity", "Low Risk", 92),
            ("Water leaking inside fridge", "Defrost Drain Line", "1. Locate the defrost drain hole at the back interior\n2. Clear the drain with warm water and a pipe cleaner\n3. Check for ice blocking the drain\n4. Inspect the drain pan underneath for cracks\n5. Install a drain line heater if repeated freezing occurs", "Low Risk", 90),
            ("Fridge making loud noise", "Evaporator Fan Motor", "1. Identify the noise source (back, bottom, or inside)\n2. If from inside - evaporator fan may be hitting ice\n3. Defrost the unit for 24 hours\n4. Check fan blade for damage\n5. Replace evaporator fan motor if bearing is worn", "Low Risk", 88),
            ("Ice maker not working", "Ice Maker Module / Water Inlet Valve", "1. Check water supply line is connected and open\n2. Ensure freezer is at -18°C or below\n3. Inspect the water inlet valve filter for sediment\n4. Test the ice maker module for power\n5. Replace water inlet valve or ice maker module", "Low Risk", 87),
            ("Fridge light not working", "LED Light Module", "1. Check if the door switch activates properly\n2. Replace the LED light bulb\n3. Test the door switch with a multimeter\n4. Check wiring connections to the light socket\n5. Replace the LED light module assembly", "Low Risk", 95),
            ("Compressor running continuously", "Thermostat / Temperature Sensor", "1. Check if door seals are intact - do the paper test\n2. Ensure the fridge isn't overloaded\n3. Clean condenser coils\n4. Test the thermostat with a multimeter\n5. Replace thermostat or temperature sensor if faulty", "Medium Risk", 90),
            ("Strange odor from fridge", "Drain Pan / Internal Contamination", "1. Remove all expired food items\n2. Clean interior with baking soda solution\n3. Clean and disinfect the drain pan underneath\n4. Check the drip tray for stagnant water\n5. Place activated charcoal inside for ongoing odor control", "Low Risk", 85),
            ("Fridge door not sealing", "Door Gasket / Magnetic Seal", "1. Clean the door gasket with warm soapy water\n2. Check for visible cracks or deformation\n3. Test seal by closing door on a paper bill\n4. Apply petroleum jelly to improve seal temporarily\n5. Replace the door gasket if damaged", "Low Risk", 91),
            ("Electrical shock from fridge body", "Grounding Fault / Compressor Winding Leak", "1. STOP using the fridge immediately\n2. Unplug from power source\n3. Check the power cord for damage\n4. Verify the outlet has proper grounding\n5. Compressor winding insulation may be compromised - professional inspection required", "High Risk", 97),
        ],
        "models": lambda pfx: [f"{pfx}-RF{random.randint(1000,9999)}" for _ in range(5)]
    },
    "Air Conditioner": {
        "faults": [
            ("AC not cooling effectively", "Refrigerant System", "1. Clean or replace the air filter\n2. Check if the outdoor unit fan is running\n3. Inspect the evaporator coils for ice buildup\n4. Verify the thermostat setting is below room temperature\n5. Low refrigerant may indicate a leak - professional recharge needed", "Medium Risk", 93),
            ("AC making rattling noise", "Fan Blade / Compressor Mount", "1. Turn off AC and check for loose panels\n2. Inspect the fan blade for cracks or debris\n3. Check the compressor mounting bolts\n4. Clear any debris from the outdoor unit\n5. Tighten or replace damaged fan blade", "Low Risk", 89),
            ("Water dripping from indoor unit", "Condensate Drain Line", "1. Turn off the AC\n2. Check the condensate drain line for clogs\n3. Flush the drain line with diluted bleach\n4. Inspect the drain pan for cracks\n5. Ensure the unit is properly leveled for drainage", "Low Risk", 92),
            ("AC turning on and off repeatedly", "Compressor Overload Protector", "1. Check and clean the air filter\n2. Ensure the outdoor unit has adequate airflow\n3. Check refrigerant levels\n4. Inspect the compressor capacitor\n5. Replace overload protector if compressor is overheating", "Medium Risk", 88),
            ("Bad smell from AC", "Evaporator Coil / Filter Contamination", "1. Remove and clean or replace the air filter\n2. Apply evaporator coil cleaner spray\n3. Run the fan mode for 30 minutes to dry coils\n4. Clean the drain pan with antibacterial solution\n5. Schedule professional deep cleaning annually", "Low Risk", 90),
            ("AC remote not working", "IR Receiver / Remote PCB", "1. Replace remote batteries\n2. Check IR signal with phone camera\n3. Clean the IR receiver on the indoor unit\n4. Reset the remote by removing batteries for 30 seconds\n5. Replace remote or IR receiver module", "Low Risk", 94),
            ("Outdoor unit not starting", "Capacitor / Contactor", "1. Check the circuit breaker for the outdoor unit\n2. Listen for humming from the compressor\n3. Inspect the capacitor for bulging or leaking\n4. Check the contactor for pitting or corrosion\n5. Replace capacitor or contactor as needed", "High Risk", 91),
            ("Ice forming on AC pipes", "Refrigerant Level / Airflow Restriction", "1. Turn off AC and let ice melt completely\n2. Check and clean the air filter\n3. Ensure all supply vents are open\n4. Check for refrigerant leak signs\n5. Professional refrigerant level check required", "Medium Risk", 87),
            ("AC circuit breaker keeps tripping", "Compressor Winding / Wiring Fault", "1. STOP using the AC immediately\n2. Check for visible wire damage\n3. Ensure the circuit is not overloaded with other devices\n4. Test compressor winding resistance\n5. Professional electrical inspection required", "High Risk", 96),
            ("Uneven cooling in room", "Airflow Direction Motor / Louver", "1. Adjust the airflow direction louvers\n2. Check for obstructions near the indoor unit\n3. Ensure the fan speed is set to auto or high\n4. Check the swing motor functionality\n5. Replace the louver motor if stuck", "Low Risk", 85),
        ],
        "models": lambda pfx: [f"{pfx}-AC{random.randint(1000,9999)}" for _ in range(5)]
    },
    "Microwave Oven": {
        "faults": [
            ("Microwave not heating", "Magnetron Tube", "1. Check that the door closes and latches properly\n2. Test with a cup of water for 60 seconds\n3. Listen for the magnetron humming\n4. Check the high voltage diode and capacitor\n5. Magnetron replacement needed - MUST be done by certified technician", "High Risk", 95),
            ("Turntable not rotating", "Turntable Motor", "1. Remove the turntable and clean the roller ring\n2. Check for food debris under the turntable\n3. Ensure the coupler is properly seated\n4. Test the turntable motor\n5. Replace the turntable motor if defective", "Low Risk", 93),
            ("Sparking inside microwave", "Waveguide Cover / Metal Contamination", "1. STOP the microwave immediately\n2. Remove any metal objects or foil\n3. Check the waveguide cover for burn marks\n4. Clean or replace the waveguide cover\n5. Inspect the interior cavity for paint damage", "High Risk", 97),
            ("Display not working", "Control Panel PCB", "1. Unplug for 5 minutes to reset\n2. Check if the microwave still operates with physical buttons\n3. Inspect the control panel ribbon cable\n4. Test the transformer supplying the display\n5. Replace the control panel PCB", "Low Risk", 88),
            ("Door won't close properly", "Door Latch Assembly / Interlock Switch", "1. Inspect the door hooks for damage\n2. Check the door seal for deformation\n3. Clean the latch mechanism\n4. Test the interlock switches\n5. Replace door latch assembly - DO NOT bypass interlocks", "High Risk", 92),
            ("Microwave runs but no timer countdown", "Control Board Timer Circuit", "1. Unplug and wait 5 minutes\n2. Try a factory reset if available\n3. Check control board connections\n4. Test the control board relay\n5. Replace the control board", "Low Risk", 86),
            ("Loud buzzing noise during operation", "High Voltage Diode / Magnetron", "1. Some humming is normal during operation\n2. If excessively loud, stop using immediately\n3. Check the turntable for vibration\n4. The magnetron or HV diode may be failing\n5. Professional repair required for HV components", "Medium Risk", 89),
            ("Microwave starts by itself", "Interlock Switch Malfunction", "1. UNPLUG IMMEDIATELY - this is a safety hazard\n2. Do not use the microwave\n3. The interlock switch or control relay is stuck\n4. This requires immediate professional repair\n5. DO NOT attempt self-repair of interlock system", "High Risk", 98),
        ],
        "models": lambda pfx: [f"{pfx}-MW{random.randint(1000,9999)}" for _ in range(4)]
    },
    "Sound System": {
        "faults": [
            ("No sound output", "Amplifier Module", "1. Check all cable connections\n2. Try different audio source\n3. Verify input selection on the unit\n4. Test with headphone output if available\n5. Amplifier module may need replacement", "Low Risk", 90),
            ("Bluetooth not pairing", "Bluetooth Module", "1. Reset Bluetooth by holding the pair button for 10 seconds\n2. Delete the device from phone's Bluetooth list and re-pair\n3. Ensure no other device is connected\n4. Update firmware if available\n5. Bluetooth module may be faulty", "Low Risk", 91),
            ("Distorted sound at high volume", "Speaker Driver / Crossover Network", "1. Reduce volume below 80%\n2. Check speaker wire connections\n3. Inspect speaker cones for tears\n4. Test with different audio source\n5. Speaker driver or crossover network may need replacement", "Low Risk", 87),
            ("Subwoofer not working", "Subwoofer Amplifier", "1. Check subwoofer cable connection\n2. Verify subwoofer is enabled in settings\n3. Test the subwoofer power independently\n4. Check the internal fuse of the subwoofer\n5. Replace the subwoofer amplifier board", "Low Risk", 89),
            ("Humming or buzzing from speakers", "Ground Loop / Power Filter", "1. Check for ground loop - try different outlet\n2. Separate audio cables from power cables\n3. Use a ground loop isolator\n4. Check speaker wire for damage\n5. Add a power conditioner to eliminate interference", "Low Risk", 86),
            ("Unit powers off randomly", "Power Supply / Thermal Protection", "1. Check ventilation around the unit\n2. Clean dust from vents\n3. Check if the unit is overheating\n4. Inspect the power supply capacitors\n5. Thermal protection circuit or power supply may need repair", "Medium Risk", 88),
        ],
        "models": lambda pfx: [f"{pfx}-SS{random.randint(1000,9999)}" for _ in range(4)]
    },
    "Vacuum Cleaner": {
        "faults": [
            ("Loss of suction power", "Motor Filter / Suction Pathway", "1. Empty the dustbin or replace the bag\n2. Clean or replace the HEPA filter\n3. Check for blockages in the hose and nozzle\n4. Inspect the brush roll for tangled hair/debris\n5. Check the suction motor if all pathways are clear", "Low Risk", 92),
            ("Brush roll not spinning", "Belt / Brush Motor", "1. Remove tangled hair and debris from brush\n2. Check the drive belt for wear or breakage\n3. Ensure the brush roll selector is set to 'on'\n4. Test the brush motor with a multimeter\n5. Replace belt or brush motor as needed", "Low Risk", 90),
            ("Vacuum overheating and shutting off", "Motor Thermal Cutoff", "1. Turn off and let cool for 30 minutes\n2. Empty the dustbin completely\n3. Clean all filters thoroughly\n4. Check for airflow blockages\n5. Motor thermal cutoff may need reset or replacement", "Medium Risk", 88),
            ("Strange burning smell", "Motor Winding / Belt Friction", "1. Turn off immediately and unplug\n2. Check the belt for signs of melting or friction\n3. Remove any blockages causing motor strain\n4. Check the motor brushes for wear\n5. Motor winding may be burnt - replacement needed", "High Risk", 94),
        ],
        "models": lambda pfx: [f"{pfx}-VC{random.randint(1000,9999)}" for _ in range(3)]
    },
    "Electric Kettle": {
        "faults": [
            ("Kettle not heating water", "Heating Element", "1. Check the power base connection\n2. Ensure the kettle is properly seated on the base\n3. Check the power indicator light\n4. Test the outlet with another device\n5. Heating element may have failed - replacement needed", "Medium Risk", 91),
            ("Kettle not auto-shutting off", "Thermal Switch / Steam Sensor", "1. STOP using the kettle - overboiling risk\n2. Check if the steam vent is blocked\n3. Clean the steam tube passage\n4. Test the thermal switch\n5. Replace the thermal switch immediately", "High Risk", 95),
            ("Water leaking from base", "Base Seal / Heating Element Gasket", "1. Check the water level is not overfilled\n2. Inspect the base seal for cracks\n3. Check around the heating element for corrosion\n4. Ensure the kettle sits properly on the base\n5. Replace the base seal or heating element gasket", "High Risk", 93),
            ("Metallic taste in water", "Heating Element Corrosion", "1. Descale with white vinegar solution (1:1 ratio)\n2. Boil clean water 3-4 times and discard\n3. Check heating element for visible corrosion\n4. If element is corroded, replacement is needed\n5. Consider using filtered water to prevent future buildup", "Low Risk", 86),
        ],
        "models": lambda pfx: [f"{pfx}-EK{random.randint(1000,9999)}" for _ in range(3)]
    },
}

def generate_rows():
    rows = []
    row_id = 1
    for brand in BRANDS:
        pfx = BRAND_PREFIXES[brand]
        for category, data in CATEGORIES.items():
            models = data["models"](pfx)
            for fault_desc, component, solution, safety, base_conf in data["faults"]:
                for model in models:
                    conf = min(99, max(80, base_conf + random.randint(-3, 3)))
                    rows.append([
                        row_id, brand, model, category, fault_desc,
                        component, solution, safety, f"{conf}%"
                    ])
                    row_id += 1
    return rows

def create_workbook(rows):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "RAG_Database"

    headers = ["ID", "Brand", "Model Name", "Category", "Symptom/Fault Description",
               "Internal Component", "Actionable Solution", "Safety Level", "Confidence Score"]

    header_fill = PatternFill("solid", fgColor="1a1a2e")
    header_font = Font(name="Calibri", size=11, bold=True, color="00d4ff")
    thin_border = Border(
        left=Side(style="thin", color="333333"),
        right=Side(style="thin", color="333333"),
        top=Side(style="thin", color="333333"),
        bottom=Side(style="thin", color="333333")
    )

    for col, h in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col, value=h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", wrap_text=True)
        cell.border = thin_border

    risk_fills = {
        "High Risk": PatternFill("solid", fgColor="ff4444"),
        "Medium Risk": PatternFill("solid", fgColor="ffaa00"),
        "Low Risk": PatternFill("solid", fgColor="44ff44"),
    }

    for r, row_data in enumerate(rows, 2):
        for c, val in enumerate(row_data, 1):
            cell = ws.cell(row=r, column=c, value=val)
            cell.border = thin_border
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            if c == 8:  # Safety Level
                cell.fill = risk_fills.get(val, PatternFill())

    col_widths = [6, 12, 16, 18, 40, 30, 60, 14, 14]
    for i, w in enumerate(col_widths, 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w

    ws.auto_filter.ref = ws.dimensions
    ws.freeze_panes = "A2"
    return wb

if __name__ == "__main__":
    print("Generating ElectraSafe AI RAG Database...")
    rows = generate_rows()
    print(f"Generated {len(rows)} entries across {len(BRANDS)} brands")
    wb = create_workbook(rows)
    path = "Smart_Electrical_Fault_Detector_RAG_Database.xlsx"
    wb.save(path)
    print(f"Saved to {path}")

    # Print summary
    from collections import Counter
    brand_counts = Counter(r[1] for r in rows)
    cat_counts = Counter(r[3] for r in rows)
    safety_counts = Counter(r[7] for r in rows)
    print("\n--- Summary ---")
    for b, c in sorted(brand_counts.items()):
        print(f"  {b}: {c} entries")
    print(f"\nCategories: {dict(cat_counts)}")
    print(f"Safety: {dict(safety_counts)}")
