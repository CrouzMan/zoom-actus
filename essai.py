import json,urllib.request,urllib.error,time
H="temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,relative_humidity_2m,uv_index,is_day,cloud_cover_low,cloud_cover_mid,cloud_cover_high,pressure_msl"
for m in ["best_match","meteofrance_seamless","ecmwf_ifs025","ecmwf_ifs","icon_seamless","gfs_seamless","ukmo_seamless"]:
    u=f"https://api.open-meteo.com/v1/forecast?latitude=43.6045&longitude=1.444&timezone=Europe%2FParis&forecast_days=15&models={m}&hourly={H}&daily=sunrise,sunset&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,relative_humidity_2m,is_day"
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={"Origin":"https://crouzman.github.io"}),timeout=20);d=json.load(r)
        print("M",m,"CORS",r.headers.get("Access-Control-Allow-Origin"),{k:sum(x is not None for x in v) for k,v in d["hourly"].items()})
        print("M",m,"cur",json.dumps(d.get("current")),"daily",d["daily"]["sunrise"][:2],len(d["daily"]["time"]))
        if m=="best_match": print("BRUT"+json.dumps(d,separators=(",",":")))
    except urllib.error.HTTPError as e: print("M",m,e.code,e.read()[:200])
    time.sleep(1)
