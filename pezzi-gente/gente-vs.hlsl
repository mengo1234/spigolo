// INITIAL HLSL BEGIN

#pragma warning( disable: 3081 3556 3557 3571 )
struct _sGambe_0
{
    float3 _uh0;
    float3 _uh1;
    float3 _ud0;
    float3 _ud1;
    float3 _uX;
    float _ul0;
    float _ul1;
    float _uD;
    float _uterra;
    float _usc;
    float _uorlo;
};
#pragma pack_matrix(row_major)
struct rm__sGambe_0
{
    float3 _uh0;
    float3 _uh1;
    float3 _ud0;
    float3 _ud1;
    float3 _uX;
    float _ul0;
    float _ul1;
    float _uD;
    float _uterra;
    float _usc;
    float _uorlo;
};
#pragma pack_matrix(column_major)
struct std__sGambe_0
{
    float3 _uh0;
    float3 _uh1;
    float3 _ud0;
    float3 _ud1;
    float3 _uX;
    float _ul0;
    float _ul1;
    float _uD;
    float _uterra;
    float _usc;
    float _uorlo;
};
#pragma pack_matrix(row_major)
struct std_rm__sGambe_0
{
    float3 _uh0;
    float3 _uh1;
    float3 _ud0;
    float3 _ud1;
    float3 _uX;
    float _ul0;
    float _ul1;
    float _uD;
    float _uterra;
    float _usc;
    float _uorlo;
};
#pragma pack_matrix(column_major)
struct std_fp__sGambe_0
{
    float3 _uh0;
    float pad_0;
    float3 _uh1;
    float pad_1;
    float3 _ud0;
    float pad_2;
    float3 _ud1;
    float pad_3;
    float3 _uX;
    float _ul0;
    float _ul1;
    float _uD;
    float _uterra;
    float _usc;
    float _uorlo;
    float pad_4;
    float pad_5;
    float pad_6;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sGambe_0
{
    float3 _uh0;
    float pad_7;
    float3 _uh1;
    float pad_8;
    float3 _ud0;
    float pad_9;
    float3 _ud1;
    float pad_10;
    float3 _uX;
    float _ul0;
    float _ul1;
    float _uD;
    float _uterra;
    float _usc;
    float _uorlo;
    float pad_11;
    float pad_12;
    float pad_13;
};
#pragma pack_matrix(column_major)
struct _sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(row_major)
struct rm__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(column_major)
struct std__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(row_major)
struct std_rm__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(column_major)
struct std_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_14;
    float pad_15;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_16;
    float pad_17;
};
#pragma pack_matrix(column_major)
float float_ctor_int(int x0)
{
    return float(x0);
}
float2 vec2_ctor(float x0, float x1)
{
    return float2(x0, x1);
}
float3 vec3_ctor(float x0, float x1, float x2)
{
    return float3(x0, x1, x2);
}
float3x3 mat3_ctor(float3 x0, float3 x1, float3 x2)
{
    return float3x3(x0, x1, x2);
}
float3x3 mat3_ctor(float4x4 x0)
{
    return float3x3(x0[0][0], x0[0][1], x0[0][2], x0[1][0], x0[1][1], x0[1][2], x0[2][0], x0[2][1], x0[2][2]);
}
float4 vec4_ctor(bool4 x0)
{
    return float4(x0);
}
float4 vec4_ctor(float x0)
{
    return float4(x0, x0, x0, x0);
}
float4 vec4_ctor(float x0, float x1, float x2, float x3)
{
    return float4(x0, x1, x2, x3);
}
float4 vec4_ctor(float2 x0, float x1, float x2)
{
    return float4(x0, x1, x2);
}
float4 vec4_ctor(float2 x0, float2 x1)
{
    return float4(x0, x1);
}
float4 vec4_ctor(float3 x0, float x1)
{
    return float4(x0, x1);
}
float4 vec4_ctor_int(float3 x0, int x1)
{
    return float4(x0, x1);
}
int int_ctor(float x0)
{
    return int(x0);
}
int2 ivec2_ctor(float x0, float x1)
{
    return int2(x0, x1);
}
int2 ivec2_ctor_int_int(int x0, int x1)
{
    return int2(x0, x1);
}
// Uniforms

uniform float4x4 _umodelMatrix : register(c0);
uniform float4x4 _umodelViewMatrix : register(c4);
uniform float4x4 _uprojectionMatrix : register(c8);
uniform float4x4 _uviewMatrix : register(c12);
uniform float3x3 _unormalMatrix : register(c16);
uniform float3 _ucameraPosition : register(c19);
uniform float _uora : register(c20);
uniform float3 _uvento : register(c21);
uniform float4x4 _udirectionalShadowMatrix[2] : register(c22);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[2] : register(c30);
static const uint _uossaT = 0;
static const uint _utinteT = 1;
uniform Texture2D<float4> textures2D[2] : register(t0);
uniform SamplerState samplers2D[2] : register(s0);
#ifdef ANGLE_ENABLE_LOOP_FLATTEN
#define LOOP [loop]
#define FLATTEN [flatten]
#else
#define LOOP
#define FLATTEN
#endif
// Attributes
static float3 _uposition = {0, 0, 0};
static float3 _unormal = {0, 0, 0};
static float4 _uchi = {0, 0, 0, 0};
static float2 _uuvp = {0, 0};
static float4 _uossa4 = {0, 0, 0, 0};
static float4 _upesi4 = {0, 0, 0, 0};

static float4 gl_Position = float4(0, 0, 0, 0);

// Varyings
static  float3 _uvViewPosition = {0, 0, 0};
static  float2 _uvUvp = {0, 0};
static  float3 _uvRest = {0, 0, 0};
static  float _uvCav = {0};
static nointerpolation float4 _uvChi = {0, 0, 0, 0};
static nointerpolation float _uvDis = {0};
static nointerpolation float _uvVia = {0};
static nointerpolation float4 _uvCopre = {0, 0, 0, 0};
static nointerpolation float _uvPortato = {0};
static nointerpolation float _uvBianca = {0};
static  float _uvEsce = {0};
static  float _uvFogDepth = {0};
static  float3 _uvFoschiaDir = {0, 0, 0};
static  float3 _uvNormal = {0, 0, 0};
static  float4 _uvDirectionalShadowCoord[2] = {0, 0, 0, 0, 0, 0, 0, 0};

cbuffer DriverConstants : register(b1)
{
    float2 dx_ViewScale  : packoffset(c1);
    float clipControlOrigin : packoffset(c1.z);
    float clipControlZeroToOne : packoffset(c1.w);
    struct SamplerMetadata
    {
        int baseLevel;
        int wrapModes;
        int2 padding;
        int4 intBorderColor;
    };
    SamplerMetadata samplerMetadata[2] : packoffset(c3);
};

int2 gl_texture2DSize(uint samplerIndex, int lod)
{
    int baseLevel = 0;
    uint width; uint height; uint numberOfLevels;
    textures2D[samplerIndex].GetDimensions(baseLevel, width, height, numberOfLevels);
    width = max(width >> lod, 1);
    height = max(height >> lod, 1);
    return int2(width, height);
}

float4 gl_texture2DFetch(uint samplerIndex, int2 t, int mip)
{
    return textures2D[samplerIndex].Load(int3(t.x, t.y, mip));
}

float atan_emu(float y, float x)
{
    if(x == 0 && y == 0) x = 1;
    return atan2(y, x);
}


float mod_emu(float x, float y)
{
    return x - y * floor(x / y);
}


float tanh_emu(float x)
{
    return (abs(x) > 15.0) ? sign(x) : tanh(x);
}


float dyn_index_vec4_float4_int(in float4 base, in int index)
{
switch (index) {
case (0):
return base[0];
case (1):
return base[1];
case (2):
return base[2];
case (3):
return base[3];
default:
break;
}
if ((index < 0))
{
return base[0];
}
{
return base[3];
}
}
;
;
static float4 sc5b = {0, 0, 0, 0};
static float4 sc5e = {0, 0, 0, 0};
static float sd6b = {0.0};
float3 f_transformNormalByInverseViewMatrix(in float3 sbe0, in float4x4 sbe1)
{
return normalize(mul(vec4_ctor(sbe0, 0.0), transpose(sbe1)).xyz);
}
float f_cresta(in float sbf8)
{
float sbf9 = (0.5 - (0.5 * cos((6.28318024 * (sbf8 + (0.0549999997 * sin((6.28318024 * sbf8))))))));
return (((sbf9 * sbf9) * (1.45000005 - (0.449999988 * sbf9))) - 0.360000014);
}
float f_storto(in float3 sbfb)
{
return ((0.5 * sin((((sbfb.x * 31.0) + (sbfb.y * 19.0)) + 1.0))) + (0.5 * sin((((sbfb.y * 43.0) - (sbfb.z * 37.0)) + (sbfb.x * 11.0)))));
}
float f_pSnodo(in float3 sbfd, in float3 sbfe, in float3 sbff, in float3 sc00, in float sc01, in float sc02, in float sc03)
{
float3 sc04 = (sbfd - sbfe);
float sc05 = dot(sc04, sbff);
bool sf8e = (sc01 < 0.0599999987);
if ((!sf8e))
{
(sf8e = (abs(sc05) > (sc02 * 3.20000005)));
}
if (sf8e)
{
return 0.0;
}
float sc06 = dot(normalize(((sc04 - (sbff * sc05)) + 9.99999975e-06)), sc00);
float sc07 = smoothstep(0.100000001, 1.5, sc01);
float sc08 = ((1.0 - sc06) * sc02);
float sc09 = (length(vec2_ctor(sc05, sc08)) / sc02);
float sc0a = f_storto(sbfd);
if ((sc02 > 0.0700000003))
{
float sc0b = (sc04.x / sc02);
float sc0c = (sc05 / (sc02 * sc03));
float sc0d = (1.0 - smoothstep(0.0, 0.720000029, abs((((sc0c + 0.670000017) + (0.289999992 * sc0b)) + (0.129999995 * sc0a)))));
float sc0e = (1.0 - smoothstep(0.0, 0.779999971, abs((((sc0c - 0.5) - (0.180000007 * sc0b)) + (0.119999997 * sc0a)))));
float sc0f = (1.0 - smoothstep(0.0, 0.920000017, abs(((sc0c + (0.189999998 * sc0b)) - (0.129999995 * sc0a)))));
float sc10 = ((((0.0460000001 * sc0d) * (1.0 - smoothstep(-0.360000014, 0.74000001, sc0b))) + ((0.0659999996 * sc0e) * smoothstep(-0.670000017, 0.430000007, sc0b))) + (0.0460000001 * sc0f));
float sc11 = smoothstep(0.319999993, 0.899999976, ((-sc0b) * sign(sbfe.x)));
float sc12 = (sc11 * smoothstep(-0.400000006, -0.200000003, (sc04.z / sc02)));
return (((sc07 * sc02) * smoothstep((0.0799999982 - (0.400000006 * sc12)), 0.850000024, sc06)) * sc10);
}
float sc13 = (atan_emu(sc05, (sc08 + (sc02 * 0.620000005))) / 3.14159012);
float sc14 = f_cresta((((((sc13 * 5.4000001) / sc03) + 0.300000012) + (0.340000004 * sc0a)) + (0.119999997 * sc09)));
float sc15 = ((smoothstep(-0.949999988, 0.449999988, sc06) * exp((((-sc09) * sc09) * 0.300000012))) * (0.720000029 + (0.550000012 * sc0a)));
return (((sc07 * smoothstep(3.20000005, 2.29999995, (abs(sc05) / sc02))) * sc02) * (((0.300000012 * sc15) * sc14) + ((0.0350000001 * smoothstep(0.200000003, 1.0, sc06)) * exp((((-sc09) * sc09) * 1.39999998)))));
}
float f_pSpalla_float4(in float3 sc17, in float4 sc18, in float sc19)
{
float sc1a = smoothstep(-0.449999988, 0.75, sc18.w);
if ((sc1a < 0.0199999996))
{
return 0.0;
}
float sf8f = {0};
if ((sc17.x < 0.0))
{
(sf8f = -1.0);
}
else
{
(sf8f = 1.0);
}
float sc1b = sf8f;
float3 sc1c = (sc17 - sc18.xyz);
(sc1c.x *= sc1b);
float sc1d = f_storto(sc17);
float sc1e = exp(((-dot((sc1c - float3(-0.0450000018, 0.0599999987, 0.0)), (sc1c - float3(-0.0450000018, 0.0599999987, 0.0)))) / 0.00600000005));
float sc1f = ((0.0149999997 * sc1e) * f_cresta((((sc1c.x + (0.219999999 * abs(sc1c.z))) + (0.0120000001 * sc1d)) / (0.0460000001 * sc19))));
float2 sc20 = vec2_ctor(((-sc1c.x) - 0.0149999997), ((-sc1c.y) - 0.0350000001));
float sc21 = length(sc20);
float sc22 = atan_emu(sc20.y, sc20.x);
float sc23 = (0.100000001 + (0.0700000003 * sc1d));
(sc1f += (((((0.0120000001 * smoothstep(0.0350000001, 0.100000001, sc21)) * exp((((-sc21) * sc21) / ((sc23 * sc23) + 0.0120000001)))) * smoothstep(-0.899999976, -0.100000001, sc22)) * smoothstep(1.89999998, 1.20000005, sc22)) * f_cresta((((((sc22 * 1.54999995) / sc19) + (sc21 * 2.20000005)) + (0.449999988 * sc1d)) + 0.200000003))));
return (sc1a * sc1f);
}
float f_pVita_float4(in float3 sc25, in float4 sc26, in float sc27)
{
float sc28 = atan_emu(sc25.x, (sc25.z + 0.00999999978));
float sc29 = (sc25.y - sc26.w);
float sc2a = f_storto((sc25 * float3(0.600000024, 0.800000012, 0.600000024)));
float sc2b = exp((((-sc29) * sc29) / 0.0170000009));
if ((sc2b < 0.0299999993))
{
return 0.0;
}
float sc2c = (sc26.x * cos(sc28));
float sc2d = ((-sc26.y) * sin(sc28));
float sc2e = smoothstep(0.100000001, 0.850000024, (sc2c + sc2d));
float sc2f = ((sc29 + (0.0219999999 * cos((sc28 * 2.0)))) + (0.0120000001 * sc2a));
return (sc2b * (((0.023 * sc2e) * f_cresta(((sc2f / (0.0469999984 * sc27)) + 0.400000006))) + ((0.00749999983 * smoothstep(0.119999997, 0.699999988, abs(sc26.z))) * f_cresta((((sc29 + ((sign(sc26.z) * sc28) * 0.100000001)) / (0.0520000011 * sc27)) + (0.300000012 * sc2a))))));
}
float f_pAnca_float4(in float3 sc31, in float4 sc32, in float sc33)
{
float sc34 = smoothstep(0.25, 1.5, sc32.w);
float2 sc35 = vec2_ctor((abs(sc31.x) - abs(sc32.x)), (sc31.y - sc32.y));
float sc36 = ((sc35.y + 0.0920000002) - (0.479999989 * sc35.x));
float sc37 = ((0.00899999961 * (1.0 - smoothstep(0.0, (0.0540000014 * sc33), abs(sc36)))) - (0.00300000003 * (1.0 - smoothstep(0.0, (0.0329999998 * sc33), abs((sc36 + 0.0540000014))))));
return (((sc34 * sc37) * smoothstep(-0.0299999993, 0.0500000007, sc31.z)) * (1.0 - smoothstep(0.0399999991, 0.119999997, abs(sc35.x))));
}
float f_formaGamba(in float sc39, in float sc3a, in float sc3b)
{
float sc3c = ((sc39 - 0.174999997) / 0.104999997);
float sc3d = ((sc39 + 0.125) / 0.061999999);
float sc3e = ((sc39 + 0.0520000011) / 0.0340000018);
float sc3f = ((sc39 - 0.0780000016) / 0.0320000015);
float sc40 = (sc39 / 0.0359999985);
return (((((((0.00800000038 * sc3a) * sc3a) * exp(((-sc3c) * sc3c))) + (((0.00999999978 * sc3b) * sc3b) * exp(((-sc3d) * sc3d)))) - ((0.00600000005 * (0.349999994 + (0.649999976 * sc3b))) * exp(((-sc3e) * sc3e)))) - ((0.00449999981 * sc3a) * exp(((-sc3f) * sc3f)))) + ((((0.00749999983 * sc3a) * sc3a) * sc3a) * exp(((-sc40) * sc40))));
}
float f_pGambaLontana_float4(in float3 sc42, in float4 sc43)
{
if ((sc42.y > 0.819999993))
{
return 0.0;
}
float2 sc44 = vec2_ctor((abs(sc42.x) - 0.108999997), (sc42.z - 0.00400000019));
float2 sc45 = (sc44 / max(length(sc44), 0.00999999978));
float sc46 = ((sc42.y - 0.204999998) / 0.0599999987);
return ((f_formaGamba((sc42.y - sc43.y), max(sc45.y, 0.0), max((-sc45.y), 0.0)) - (0.00999999978 * smoothstep(0.165000007, 0.104999997, sc42.y))) + (0.00899999961 * exp(((-sc46) * sc46))));
}
float f_pGamba_float4(in float3 sc48, in float4 sc49, in float sc4a)
{
bool sf90 = (sc48.y > 0.819999993);
if ((!sf90))
{
(sf90 = (sc48.y < 0.129999995));
}
if (sf90)
{
return 0.0;
}
float sf91 = {0};
if ((sc48.x < 0.0))
{
(sf91 = -1.0);
}
else
{
(sf91 = 1.0);
}
float sc4b = sf91;
float sc4c = (sc48.y - sc49.y);
float sc4d = smoothstep(0.150000006, 1.35000002, sc49.w);
float sc4e = f_storto((sc48 * float3(1.0, 0.699999988, 1.0)));
float sc4f = {0.0};
float2 sc50 = vec2_ctor((abs(sc48.x) - 0.108999997), (sc48.z - 0.00400000019));
float sc51 = length(sc50);
float2 sc52 = (sc50 / max(sc51, 0.00999999978));
float sc53 = max(sc52.y, 0.0);
float sc54 = max((-sc52.y), 0.0);
if ((sc51 < 0.0199999996))
{
return 0.0;
}
(sc4f += f_formaGamba(sc4c, sc53, sc54));
float sc55 = (smoothstep(0.150000006, 0.189999998, sc48.y) * smoothstep(0.435000002, 0.284999996, sc48.y));
if ((sc55 > 0.00999999978))
{
float sc56 = (((sc48.y + ((0.0130000003 * sin(((sc52.x * 1.70000005) + (sc4b * 1.29999995)))) * sc52.y)) + (0.0109999999 * sc4e)) / (0.0540000014 * sc4a));
float sc57 = (0.579999983 + (0.419999987 * sin((((sc52.x * 2.29999995) + ((sc52.y * 1.60000002) * sc4b)) + (sc48.y * 41.0)))));
(sc4f += ((((0.0149999997 * sc55) * sc57) * (0.800000012 + ((0.449999988 * sc4d) * sc53))) * f_cresta(sc56)));
}
bool sf92 = (sc4d > 0.00999999978);
if (sf92)
{
(sf92 = (abs(sc4c) < 0.150000006));
}
if (sf92)
{
float sc58 = (smoothstep(0.100000001, 0.850000024, sc54) * smoothstep(0.144999996, 0.0549999997, abs(sc4c)));
(sc4f += (((sc4d * 0.0109999999) * sc58) * f_cresta(((((sc4c + ((0.0199999996 * sc52.x) * sc4b)) + (0.00800000038 * sc4e)) / (0.0500000007 * sc4a)) + 0.5))));
float sc59 = ((abs(sc52.x) * smoothstep(0.0199999996, 0.400000006, sc52.y)) * smoothstep(0.899999976, 0.550000012, sc52.y));
(sc4f += ((((sc4d * 0.00350000011) * sc59) * smoothstep(0.129999995, 0.0399999991, abs(sc4c))) * f_cresta(((((abs(sc4c) - (0.0340000018 * sc52.y)) + (0.00600000005 * sc4e)) / (0.0439999998 * sc4a)) + 0.300000012))));
}
return sc4f;
}
float3 f_osso_int_int(in int sc6a, in int sc6b, in float3 sc6c)
{
float4 sc6d = vec4_ctor(sc6c, 1.0);
return vec3_ctor(dot(gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sc6a * 3), sc6b), 0), sc6d), dot(gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(((sc6a * 3) + 1), sc6b), 0), sc6d), dot(gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(((sc6a * 3) + 2), sc6b), 0), sc6d));
}
void f_riga3_int_int_float4_float4_float4(in int sc6f, in int sc70, in float sc71, inout float4 sc72, inout float4 sc73, inout float4 sc74)
{
(sc72 += (sc71 * gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sc6f, sc70), 0)));
(sc73 += (sc71 * gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sc6f + 1), sc70), 0)));
(sc74 += (sc71 * gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sc6f + 2), sc70), 0)));
}
float3 f_nostro(in float3 sc76)
{
return (mul(sc76, transpose(mat3_ctor(_umodelMatrix))) / dot(_umodelMatrix[0].xyz, _umodelMatrix[0].xyz));
}
float3 f_soffia()
{
if ((abs((mod_emu((sc5b.w + 0.100000001), 32.0) - 20.1000004)) > 0.5))
{
return float3(0.0, 0.0, 0.0);
}
float sc78 = (_uuvp.y * 16.0);
float sc79 = (floor(sc78) / 15.0);
float sc7a = frac(sc78);
float sc7b = ((((sc79 * sc7a) * sqrt(sc7a)) * 0.170000002) * (1.0 - (floor((sc5b.z / 16.0)) / 15.0)));
if ((sc7b < 0.00039999999))
{
return float3(0.0, 0.0, 0.0);
}
float4 sc7c = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((sc5b.y + 0.5))), 0);
float3 sc7d = (f_nostro(_uvento) + sc7c.xyz);
float sc7e = (length(sc7d) + 0.00100000005);
float sc7f = ((dot(_uposition, float3(34.0, 9.0, 27.0)) + (floor((_uuvp.x * 32.0)) * 0.159999996)) + (sc5b.y * 1.70000005));
float sc80 = (_uora * (2.20000005 + (min(sc7e, 14.0) * 0.899999976)));
float sc81 = ((sin(((sc80 + sc7f) - (sc7a * 5.0))) * 0.600000024) + (sin((((sc80 * 1.73000002) + (sc7f * 1.89999998)) - (sc7a * 8.0))) * 0.400000006));
float3 sc82 = (sc7d / sc7e);
float3 sc83 = normalize((vec3_ctor((-sc82.z), 0.349999994, sc82.x) + 0.00100000005));
float3 sc84 = (((((sc82 + float3(0.0, 0.25, 0.0)) * sc7b) * (1.0 - exp(((-sc7e) * 0.100000001)))) * (1.0 + (0.219999999 * sc81))) + (((sc83 * sc7b) * sc81) * min(0.319999993, (0.0500000007 + (sc7e * 0.0299999993)))));
bool sf93 = (sc5b.x > 9.5);
if (sf93)
{
(sf93 = (sc5b.x < 14.5));
}
if (sf93)
{
(sc84 += ((vec3_ctor(sin(((_uora * 1.29999995) + sc7f)), 0.0, cos(((_uora * 1.10000002) + sc7f))) * sc7b) * 0.0350000001));
}
float3 sc85 = normalize((_uposition - vec3_ctor(0.0, clamp(_uposition.y, 1.29999995, 1.70000005), 0.0149999997)));
return (sc84 - ((sc85 * min(0.0, dot(sc84, sc85))) * 0.720000029));
}
float4 f_cella_int(in int sc87)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sc87, int_ctor((sc5b.y + 0.5))), 0);
}
float f_capoBase(in float sc89)
{
float sf94 = {0};
bool sf96 = (sc89 == 13.0);
if (sf96)
{
(sf96 = (sc5b.x > 24.5));
}
bool sf95 = sf96;
if (sf95)
{
(sf95 = (sc5b.x < 28.5));
}
if (sf95)
{
(sf94 = 3.0);
}
else
{
(sf94 = sc89);
}
return sf94;
}
float3 f_giro(in float3 sc8b, in float3 sc8c, in float sc8d)
{
float sc8e = cos(sc8d);
return (((sc8b * sc8e) + (cross(sc8c, sc8b) * sin(sc8d))) + ((sc8c * dot(sc8c, sc8b)) * (1.0 - sc8e)));
}
float f_pesoOsso(in float sc90)
{
return dot(vec4_ctor((abs((sc5e - vec4_ctor(sc90))) < float4(0.5, 0.5, 0.5, 0.5))), _upesi4);
}
void f_giraSpalla_float4_float4_float4(in float4 sc92, in float4 sc93, in float4 sc94, in float3 sc95, inout float3 sc96, inout float3 sc97)
{
bool sf97 = (_uposition.y < 1.10000002);
if ((!sf97))
{
(sf97 = (_uposition.y > 1.62));
}
if (sf97)
{
return;
}
float sf98 = {0};
if ((_uposition.x < 0.0))
{
(sf98 = 1.0);
}
else
{
(sf98 = 0.0);
}
float sc98 = sf98;
float sc99 = (15.0 + (19.0 * sc98));
float sc9a = f_pesoOsso(sc99);
bool sf9a = (sc9a < 0.00600000005);
if ((!sf9a))
{
bool sf9b = (sc9a > 0.994000018);
if (sf9b)
{
bool sf9c = (_uposition.y < 1.29999995);
if ((!sf9c))
{
(sf9c = (abs(_uposition.x) > 0.400000006));
}
(sf9b = sf9c);
}
(sf9a = sf9b);
}
bool sf99 = sf9a;
if ((!sf99))
{
(sf99 = (f_pesoOsso((sc99 + 1.0)) > 0.00200000009));
}
if (sf99)
{
return;
}
float4 sc9b = f_cella_int((196 + int_ctor(sc98)));
bool sf9d = (sc9a > 0.994000018);
if (sf9d)
{
(sf9d = (sc9b.w < 0.100000001));
}
if (sf9d)
{
return;
}
int sc9c = int_ctor((sc5b.y + 0.5));
int sc9d = (int_ctor(sc99) * 3);
float4 sc9e = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sc9d, sc9c), 0);
float4 sc9f = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sc9d + 1), sc9c), 0);
float4 sca0 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sc9d + 2), sc9c), 0);
float3 sca1 = (_uposition - sc9b.xyz);
float3 sca2 = normalize((f_cella_int((192 + int_ctor(sc98))).xyz - sc9b.xyz));
float sca3 = dot(sca1, sca2);
(sca1 -= (sca2 * sca3));
float3 sca4 = normalize((float3(0.0, 1.0, 0.0) - (sca2 * sca2.y)));
float sca5 = dot(sca1, sca4);
float sca6 = smoothstep(-0.00999999978, 0.0500000007, sca5);
(sca4 *= (((((0.400000006 * sca5) * smoothstep(0.0199999996, 0.0599999987, sca5)) * smoothstep(0.100000001, 0.949999988, sc9b.w)) * smoothstep(0.125, 0.0399999991, sca3)) * smoothstep(-0.0500000007, 0.0199999996, sca3)));
if ((sc9a > 0.994000018))
{
(sc96 -= vec3_ctor(dot(sc9e.xyz, sca4), dot(sc9f.xyz, sca4), dot(sca0.xyz, sca4)));
return;
}
float sca7 = (1.0 / (1.0 - sc9a));
float sca8 = dot(sc9e.xyz, sc9e.xyz);
float4 sca9 = ((sc92 - (sc9a * sc9e)) * sca7);
float4 scaa = ((sc93 - (sc9a * sc9f)) * sca7);
float4 scab = ((sc94 - (sc9a * sca0)) * sca7);
float4 scac = vec4_ctor(sc9b.xyz, 1.0);
float3 scad = (vec3_ctor((dot(sca0.xyz, scaa.xyz) - dot(sc9f.xyz, scab.xyz)), (dot(sc9e.xyz, scab.xyz) - dot(sca0.xyz, sca9.xyz)), (dot(sc9f.xyz, sca9.xyz) - dot(sc9e.xyz, scaa.xyz))) / sca8);
float scae = length(scad);
if ((scae < 0.0199999996))
{
return;
}
(scad /= scae);
float scaf = atan_emu((0.5 * scae), (0.5 * ((((dot(sc9e.xyz, sca9.xyz) + dot(sc9f.xyz, scaa.xyz)) + dot(sca0.xyz, scab.xyz)) / sca8) - 1.0)));
float scb0 = (0.5 * (sca3 + sqrt(((sca3 * sca3) + 0.00079999998))));
float scb1 = (sca3 - scb0);
float scb2 = (sca6 * smoothstep(0.449999988, 1.89999998, scaf));
(sca1 -= sca4);
float3 scb3 = vec3_ctor(dot(sca9.xyz, sca2), dot(scaa.xyz, sca2), dot(scab.xyz, sca2));
float3 scb4 = vec3_ctor(dot(sca9.xyz, sca1), dot(scaa.xyz, sca1), dot(scab.xyz, sca1));
float3 scb5 = vec3_ctor(dot(sca9.xyz, sc95), dot(scaa.xyz, sc95), dot(scab.xyz, sc95));
(sc96 = ((((vec3_ctor(dot(sc92, scac), dot(sc93, scac), dot(sc94, scac)) + f_giro(scb4, scad, (scaf * lerp(sc9a, smoothstep(0.0500000007, 0.850000024, sc9a), scb2)))) + (scb0 * f_giro(scb3, scad, (scaf * smoothstep(0.0, 0.800000012, sc9a))))) + (scb1 * f_giro(scb3, scad, (scaf * smoothstep(0.5, 1.0, sc9a))))) + (((float3(0.0, 0.0900000036, 0.0) * scb2) * sc9a) * (1.0 - sc9a))));
(sc97 = f_giro(scb5, scad, (scaf * lerp(sc9a, smoothstep(0.0, 0.600000024, sc9a), smoothstep(0.0199999996, -0.0599999987, sca1.y)))));
}
void f_saleCapo_float4_float4_float4(in float4 scb7, in float4 scb8, in float4 scb9, in float scba, inout float3 scbb)
{
bool sfa2 = (sc5b.x < 14.5);
if ((!sfa2))
{
(sfa2 = (sc5b.x > 19.5));
}
bool sfa1 = sfa2;
if (sfa1)
{
bool sfa3 = (sc5b.x < 63.5);
if ((!sfa3))
{
(sfa3 = (sc5b.x > 68.5));
}
(sfa1 = sfa3);
}
bool sfa0 = sfa1;
if ((!sfa0))
{
(sfa0 = (scba == 3.0));
}
bool sf9f = sfa0;
if ((!sf9f))
{
(sf9f = (scba == 5.0));
}
bool sf9e = sf9f;
if ((!sf9e))
{
(sf9e = (_uposition.y < 0.600000024));
}
if (sf9e)
{
return;
}
float sfa4 = {0};
if ((_uposition.x < 0.0))
{
(sfa4 = 1.0);
}
else
{
(sfa4 = 0.0);
}
float scbc = sfa4;
float scbd = f_cella_int((196 + int_ctor(scbc))).w;
float scbe = f_cella_int((197 - int_ctor(scbc))).w;
if ((max(scbd, scbe) < 0.0500000007))
{
return;
}
float scbf = smoothstep(0.0500000007, 0.949999988, scbd);
float scc0 = f_pesoOsso((16.0 + (19.0 * scbc)));
if ((scc0 > 0.5))
{
float3 scc1 = (((vec3_ctor((0.600000024 - (1.20000005 * scbc)), -0.644999981, 0.349999994) * -0.0179999992) * scbf) * smoothstep(0.5, 0.949999988, scc0));
(scbb += vec3_ctor(dot(scb7.xyz, scc1), dot(scb8.xyz, scc1), dot(scb9.xyz, scc1)));
return;
}
float scc2 = smoothstep(0.0500000007, 0.949999988, scbe);
float scc3 = (((lerp(scc2, scbf, smoothstep(-0.119999997, 0.119999997, abs(_uposition.x))) * 0.0399999991) * smoothstep(1.39999998, 1.05999994, _uposition.y)) * (1.0 - smoothstep(0.0, 0.5, f_pesoOsso((15.0 + (19.0 * scbc))))));
(scbb += (vec3_ctor(scb7.y, scb8.y, scb9.y) * scc3));
}
float f_tCampo(in float3 scc5, in float3 scc6, in float3 scc7, in float scc8, inout float3 scc9)
{
float2 scca = vec2_ctor(scc8, 0.128000006);
float2 sccb = vec2_ctor(scc5.x, (scc5.z - 0.00499999989));
float sccc = (length((sccb / scca)) + 9.99999975e-06);
float2 sccd = normalize(((sccb / (scca * scca)) + 9.99999997e-07));
float scce = ((sccc - 1.0) * min(scc8, dot(abs(sccd), scca)));
float3 sccf = (scc7 - scc6);
float scd0 = clamp((dot((scc5 - scc6), sccf) / dot(sccf, sccf)), 0.0, 1.10000002);
float3 scd1 = ((scc5 - scc6) - (sccf * scd0));
float scd2 = (length(scd1) + 9.99999975e-06);
float scd3 = {0.0850000009};
float3 scd4 = (scd1 / scd2);
(scd2 -= lerp(0.0659999996, 0.0560000017, min(scd0, 1.0)));
float scd5 = (max((scd3 - abs((scce - scd2))), 0.0) / scd3);
float sfa5 = {0};
if ((scce < scd2))
{
(sfa5 = (1.0 - (0.5 * scd5)));
}
else
{
(sfa5 = (0.5 * scd5));
}
float scd6 = sfa5;
(scc9 = normalize(((vec3_ctor(sccd.x, 0.0, sccd.y) * scd6) + (scd4 * (1.0 - scd6)))));
return (min(scce, scd2) - (((scd5 * scd5) * scd3) * 0.25));
}
void f_tesi_int(in int scd8, inout float3 scd9, inout float3 scda)
{
bool sfa6 = (abs(_uposition.x) > 0.439999998);
if ((!sfa6))
{
(sfa6 = (_uposition.y < 0.949999988));
}
if (sfa6)
{
return;
}
float4 scdb = f_cella_int((196 + scd8));
if ((scdb.w < -0.920000017))
{
return;
}
int scdc = int_ctor((sc5b.y + 0.5));
int scdd = ((15 + (19 * scd8)) * 3);
float3 scde = scdb.xyz;
float3 scdf = f_cella_int((192 + scd8)).xyz;
float4 sce0 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(33, scdc), 0);
float4 sce1 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(34, scdc), 0);
float4 sce2 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(35, scdc), 0);
float3x3 sce3 = mat3_ctor(sce0.xyz, sce1.xyz, sce2.xyz);
float3 sce4 = vec3_ctor(sce0.w, sce1.w, sce2.w);
float sce5 = max(dot(sce0.xyz, sce0.xyz), 9.99999997e-07);
float3 sce6 = (mul(transpose(sce3), (f_osso_int_int((scdd / 3), scdc, scde) - sce4)) / sce5);
float3 sce7 = (mul(transpose(sce3), (f_osso_int_int((scdd / 3), scdc, scdf) - sce4)) / sce5);
float3 sce8 = (mul(transpose(sce3), (scd9 - sce4)) / sce5);
float3 sce9 = {0, 0, 0};
float scea = (abs(scdb.x) + -0.0260000005);
float sceb = max(-0.0450000018, f_tCampo(_uposition, scde, scdf, scea, sce9));
float scec = ((((smoothstep(-0.920000017, -0.449999988, scdb.w) * smoothstep(0.980000019, 1.10000002, _uposition.y)) * smoothstep(0.0500000007, 0.129999995, abs(_uposition.x))) * (1.0 - smoothstep(0.360000014, 0.439999998, abs(_uposition.x)))) * (1.0 - smoothstep(-0.00999999978, 0.0500000007, (sce8.y - max(sce6.y, sce7.y)))));
if ((scec < 0.00999999978))
{
return;
}
float sced = {0.0};
{ for(int scee = {0}; (scee < 3); (scee++))
{
float scef = ((max(0.0, (f_tCampo(sce8, sce6, sce7, scea, sce9) - sceb)) * scec) * 0.899999976);
(sce8 -= (sce9 * scef));
(sced += scef);
}
}
if ((sced > 0.000500000024))
{
(scd9 = (mul(sce8, transpose(sce3)) + sce4));
float scf0 = length(scda);
(scda = (normalize(lerp((scda / max(scf0, 9.99999997e-07)), normalize(mul(sce9, transpose(sce3))), (0.550000012 * smoothstep(0.0, 0.0500000007, sced)))) * scf0));
}
}
void f_dritti(in float3 scf2, in float3 scf3, in float3 scf4, in float3 scf5, in float3 scf6, in float3 scf7, in float scf8, in float3 scf9, in float3 scfa, in float3 scfb, in float scfc, in float scfd, inout float3 scfe)
{
float scff = ((smoothstep(0.0500000007, 0.349999994, scfc) * smoothstep(0.449999988, 1.10000002, scf8)) * smoothstep(0.0, 0.349999994, scfd));
if ((scff < 0.00100000005))
{
return;
}
float sd00 = length(scf2);
float sd01 = (0.00300000003 * smoothstep(0.349999994, 1.29999995, scf8));
float3 sd02 = normalize(vec3_ctor(dot(scf2, scfa), dot(scf3, scfa), dot(scf4, scfa)));
float3 sd03 = normalize(vec3_ctor(dot(scf2, scf9), dot(scf3, scf9), dot(scf4, scf9)));
float3 sd04 = (-sd03);
float sd05 = (dot(scfe, sd04) + (dot(scfb, scf9) * sd00));
(scfe -= (sd04 * ((scff * 0.5) * (sd05 + sqrt(((sd05 * sd05) + (sd01 * sd01)))))));
(sd04 = ((sd02 * sin(scf8)) - (sd03 * cos(scf8))));
(sd05 = (dot(scfe, sd04) - dot(scfb, (((scf5 * sd04.x) + (scf6 * sd04.y)) + (scf7 * sd04.z)))));
(scfe -= (sd04 * ((scff * 0.5) * (sd05 + sqrt(((sd05 * sd05) + (sd01 * sd01)))))));
}
float3 f_appoggiaPiano(in float3 sd07, in float3 sd08, in float3 sd09, in float sd0a, in float sd0b)
{
float sd0c = (dot(sd09, sd07) * sd0a);
return (sd07 + (sd08 * ((sd0a * ((0.5 * (sd0c - sqrt(((sd0c * sd0c) + (sd0b * sd0b))))) - sd0c)) / max(dot(sd08, sd09), 0.100000001))));
}
void f_incavo_int_int_float4(in int sd0e, in int sd0f, in float4 sd10, in float3 sd11, in float3 sd12, in float3 sd13, in float3 sd14, in float sd15, inout float3 sd16, inout float3 sd17)
{
float sd18 = dot(sd12, sd13);
float sd19 = dot(normalize(((sd12 - (sd13 * sd18)) + 9.99999975e-06)), sd11);
float sd1a = ((smoothstep(-0.150000006, 0.449999988, sd19) * smoothstep(0.449999988, 1.10000002, sd10.w)) * sd15);
if ((sd1a < 0.00100000005))
{
return;
}
int sd1b = int_ctor((sc5b.y + 0.5));
float4 sd1c = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sd0e, sd1b), 0);
float4 sd1d = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd0e + 1), sd1b), 0);
float4 sd1e = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd0e + 2), sd1b), 0);
float4 sd1f = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sd0f, sd1b), 0);
float4 sd20 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd0f + 1), sd1b), 0);
float4 sd21 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd0f + 2), sd1b), 0);
float3 sd22 = normalize(vec3_ctor(dot(sd1c.xyz, sd13), dot(sd1d.xyz, sd13), dot(sd1e.xyz, sd13)));
float3 sd23 = normalize(vec3_ctor(dot(sd1c.xyz, sd11), dot(sd1d.xyz, sd11), dot(sd1e.xyz, sd11)));
float3 sd24 = ((sd22 * cos(sd10.w)) + (sd23 * sin(sd10.w)));
float3 sd25 = normalize((sd22 + sd24));
float3 sd26 = normalize((((sd1f.xyz * sd24.x) + (sd20.xyz * sd24.y)) + (sd21.xyz * sd24.z)));
float sd27 = dot(normalize((sd13 + sd26)), sd12);
float sd28 = smoothstep(-0.00999999978, 0.00999999978, sd27);
float sd29 = (0.00800000038 * smoothstep(0.349999994, 1.29999995, sd10.w));
float4 sd2a = vec4_ctor(sd10.xyz, 1.0);
float3 sd2b = f_appoggiaPiano(vec3_ctor(dot(sd1c.xyz, sd12), dot(sd1d.xyz, sd12), dot(sd1e.xyz, sd12)), sd22, sd25, 1.0, sd29);
float3 sd2c = f_appoggiaPiano(vec3_ctor(dot(sd1f.xyz, sd12), dot(sd20.xyz, sd12), dot(sd21.xyz, sd12)), sd24, sd25, -1.0, sd29);
(sd16 = lerp(sd16, (vec3_ctor(dot(sd1c, sd2a), dot(sd1d, sd2a), dot(sd1e, sd2a)) + lerp(sd2b, sd2c, sd28)), sd1a));
(sd17 = lerp(sd17, lerp(vec3_ctor(dot(sd1c.xyz, sd14), dot(sd1d.xyz, sd14), dot(sd1e.xyz, sd14)), vec3_ctor(dot(sd1f.xyz, sd14), dot(sd20.xyz, sd14), dot(sd21.xyz, sd14)), sd28), sd1a));
}
void f_snoda_float4_float4_float4(in float4 sd2e, in float4 sd2f, in float4 sd30, in float3 sd31, inout float3 sd32, inout float3 sd33)
{
bool sfa7 = (sc5b.w > 63.5);
if ((!sfa7))
{
(sfa7 = (dot(sd2e, sd2e) < 9.99999972e-10));
}
if (sfa7)
{
return;
}
float sd34 = (mod_emu((sc5b.w + 0.100000001), 32.0) - 0.100000001);
float sd35 = floor((sc5b.z + 0.5));
float sfa8 = {0};
if ((sd35 > 254.5))
{
(sfa8 = 9.0);
}
else
{
(sfa8 = f_capoBase(mod_emu(sd35, 16.0)));
}
float sd36 = sfa8;
bool sfab = (sd34 > 7.5);
if (sfab)
{
(sfab = (sd34 < 8.5));
}
bool sfaa = sfab;
if ((!sfaa))
{
(sfaa = (sd34 > 19.5));
}
bool sfa9 = sfaa;
if ((!sfa9))
{
bool sfac = (sd34 > 5.5);
if (sfac)
{
(sfac = (sd34 < 6.5));
}
(sfa9 = sfac);
}
if (sfa9)
{
return;
}
f_giraSpalla_float4_float4_float4(sd2e, sd2f, sd30, sd31, sd32, sd33);
bool sfad = (sd36 < 5.5);
if ((!sfad))
{
bool sfae = (sd36 > 12.5);
if (sfae)
{
(sfae = (sd36 < 13.5));
}
(sfad = sfae);
}
bool sd37 = sfad;
bool sfb1 = ((sc5b.w < 31.5) && sd37);
if (sfb1)
{
(sfb1 = (sd34 != 7.0));
}
bool sfb0 = sfb1;
if (sfb0)
{
(sfb0 = (sd34 != 9.0));
}
bool sfaf = sfb0;
if (sfaf)
{
bool sfb2 = (sd36 != 3.0);
if ((!sfb2))
{
(sfb2 = (sd35 > 15.5));
}
(sfaf = sfb2);
}
bool sd38 = sfaf;
float sfb3 = {0};
if ((_uposition.x < 0.0))
{
(sfb3 = 1.0);
}
else
{
(sfb3 = 0.0);
}
float sd39 = sfb3;
float sd3a = {0.0};
float sd3b = {0.0};
bool sd3c = {true};
float4 sd3d = vec4_ctor((15.0 + (19.0 * sd39)));
float4 sd3e = vec4_ctor((16.0 + (19.0 * sd39)));
(sd3a = dot(vec4_ctor((abs((sc5e - sd3d)) < float4(0.5, 0.5, 0.5, 0.5))), _upesi4));
(sd3b = dot(vec4_ctor((abs((sc5e - sd3e)) < float4(0.5, 0.5, 0.5, 0.5))), _upesi4));
if (((sd3a + sd3b) < 0.5))
{
(sd3c = false);
(sd3d = vec4_ctor((2.0 + (4.0 * sd39))));
(sd3e = vec4_ctor((3.0 + (4.0 * sd39))));
(sd3a = dot(vec4_ctor((abs((sc5e - sd3d)) < float4(0.5, 0.5, 0.5, 0.5))), _upesi4));
(sd3b = dot(vec4_ctor((abs((sc5e - sd3e)) < float4(0.5, 0.5, 0.5, 0.5))), _upesi4));
}
float sfb4 = {0};
bool sfb5 = (sd34 > 14.5);
if (sfb5)
{
(sfb5 = (sd34 < 15.5));
}
if (sfb5)
{
(sfb4 = 1.79999995);
}
else
{
float sfb6 = {0};
bool sfb7 = (sd34 > 0.5);
if (sfb7)
{
(sfb7 = (sd34 < 3.5));
}
if (sfb7)
{
(sfb6 = 1.39999998);
}
else
{
(sfb6 = 1.0);
}
(sfb4 = sfb6);
}
float sd3f = sfb4;
int sd40 = int_ctor(sd39);
if (((sd3a + sd3b) > 0.5))
{
int sfb8 = {0};
if (sd3c)
{
(sfb8 = 192);
}
else
{
(sfb8 = 194);
}
float4 sd41 = f_cella_int((sfb8 + sd40));
int sfb9 = {0};
if (sd3c)
{
(sfb9 = 208);
}
else
{
(sfb9 = 210);
}
float4 sd42 = f_cella_int((sfb9 + sd40));
float sfba = {0};
if (sd3c)
{
(sfba = 0.0579999983);
}
else
{
(sfba = 0.0799999982);
}
float sd43 = sfba;
float3 sd44 = (_uposition - sd41.xyz);
int sfbb = {0};
if (sd3c)
{
(sfbb = 196);
}
else
{
(sfbb = 212);
}
float3 sd45 = normalize(((sd41.xyz - f_cella_int((sfbb + sd40)).xyz) + float3(0.0, 9.99999997e-07, 0.0)));
bool sfbd = (sd3a > 0.00400000019);
if (sfbd)
{
(sfbd = (sd3b > 0.00400000019));
}
bool sfbc = sfbd;
if (sfbc)
{
(sfbc = (sd41.w > 0.0199999996));
}
if (sfbc)
{
int sd46 = int_ctor((sc5b.y + 0.5));
int sd47 = (int_ctor(sd3d.x) * 3);
int sd48 = (int_ctor(sd3e.x) * 3);
float4 sd49 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sd47, sd46), 0);
float4 sd4a = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd47 + 1), sd46), 0);
float4 sd4b = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd47 + 2), sd46), 0);
float4 sd4c = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sd48, sd46), 0);
float4 sd4d = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd48 + 1), sd46), 0);
float4 sd4e = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sd48 + 2), sd46), 0);
float sd4f = (sd3b / (sd3a + sd3b));
float sd50 = dot(sd49.xyz, sd49.xyz);
(sd4f = lerp(sd4f, smoothstep(0.159999996, 0.839999974, sd4f), 0.800000012));
float4 sd51 = lerp(sd49, sd4c, sd4f);
float4 sd52 = lerp(sd4a, sd4d, sd4f);
float4 sd53 = lerp(sd4b, sd4e, sd4f);
float3 sd54 = (vec3_ctor((dot(sd4e.xyz, sd4a.xyz) - dot(sd4d.xyz, sd4b.xyz)), (dot(sd4c.xyz, sd4b.xyz) - dot(sd4e.xyz, sd49.xyz)), (dot(sd4d.xyz, sd49.xyz) - dot(sd4c.xyz, sd4a.xyz))) / sd50);
float sd55 = length(sd54);
float sd56 = (0.5 * ((((dot(sd4c.xyz, sd49.xyz) + dot(sd4d.xyz, sd4a.xyz)) + dot(sd4e.xyz, sd4b.xyz)) / sd50) - 1.0));
(sd54 /= max(sd55, 9.99999975e-05));
float sd57 = (1.0 / max(0.219999999, sqrt(max(0.0, ((((1.0 - sd4f) * (1.0 - sd4f)) + (sd4f * sd4f)) + (((2.0 * sd4f) * (1.0 - sd4f)) * sd56))))));
float sd58 = (smoothstep(0.550000012, 0.949999988, (sd3a + sd3b)) * smoothstep(0.00999999978, 0.0599999987, sd55));
(sd57 = lerp(min(sd57, 1.04999995), sd57, smoothstep(0.550000012, -0.349999994, dot(normalize(((sd44 - (sd45 * dot(sd44, sd45))) + 9.99999975e-06)), sd42.xyz))));
float3 sd59 = vec3_ctor(dot(sd51.xyz, sd44), dot(sd52.xyz, sd44), dot(sd53.xyz, sd44));
float3 sd5a = vec3_ctor(dot(sd51.xyz, sd31), dot(sd52.xyz, sd31), dot(sd53.xyz, sd31));
(sd59 = lerp(sd59, ((sd54 * dot(sd54, sd59)) + ((sd59 - (sd54 * dot(sd54, sd59))) * sd57)), step(0.00999999978, sd55)));
(sd5a = lerp(sd5a, ((sd54 * dot(sd54, sd5a)) + ((sd5a - (sd54 * dot(sd54, sd5a))) * sd57)), step(0.00999999978, sd55)));
float4 sd5b = vec4_ctor(sd41.xyz, 1.0);
float sd5c = dot(sd44, sd45);
float sd5d = max(0.0, (-dot(normalize(((sd44 - (sd45 * sd5c)) + 9.99999975e-06)), sd42.xyz)));
float3 sd5e = ((-vec3_ctor(dot(sd51.xyz, sd42.xyz), dot(sd52.xyz, sd42.xyz), dot(sd53.xyz, sd42.xyz))) * sd57);
float sfbe = {0};
if (sd3c)
{
(sfbe = (((length((sd44 - (sd45 * sd5c))) * 0.219999999) * smoothstep(0.300000012, 2.0, sd41.w)) * pow(((4.0 * sd4f) * (1.0 - sd4f)), 1.5)));
}
else
{
(sfbe = (((smoothstep(0.300000012, 1.70000005, sd41.w) * exp((((-sd5c) * sd5c) / ((sd43 * sd43) * 0.449999988)))) * sd43) * 0.280000001));
}
(sd59 += (((sd5e * sfbe) * sd5d) * sd5d));
if (sd3c)
{
f_dritti(sd49.xyz, sd4a.xyz, sd4b.xyz, sd4c.xyz, sd4d.xyz, sd4e.xyz, sd41.w, sd42.xyz, sd45, sd44, sd5d, ((4.0 * sd4f) * (1.0 - sd4f)), sd59);
}
(sd32 = lerp(sd32, (vec3_ctor(dot(sd51, sd5b), dot(sd52, sd5b), dot(sd53, sd5b)) + sd59), sd58));
(sd33 = lerp(sd33, sd5a, sd58));
}
if (sd3c)
{
f_incavo_int_int_float4((int_ctor(sd3d.x) * 3), (int_ctor(sd3e.x) * 3), sd41, sd42.xyz, sd44, sd45, sd31, smoothstep(0.550000012, 0.949999988, (sd3a + sd3b)), sd32, sd33);
}
if (sd38)
{
(sd32 += ((normalize(sd33) * length(sd2e.xyz)) * f_pSnodo(_uposition, sd41.xyz, sd45, sd42.xyz, sd41.w, sd43, sd3f)));
}
}
bool sfbf = (sd36 < 2.5);
if (sfbf)
{
(sfbf = (sc5b.w < 95.5));
}
if (sfbf)
{
f_tesi_int(sd40, sd32, sd33);
}
else
{
bool sfc2 = sd37;
if (sfc2)
{
(sfc2 = (sd36 != 3.0));
}
bool sfc1 = sfc2;
if (sfc1)
{
(sfc1 = (abs(_uposition.x) < 0.270000011));
}
bool sfc0 = sfc1;
if (sfc0)
{
bool sfc4 = (sd36 > 4.5);
if (sfc4)
{
(sfc4 = (sd36 < 5.5));
}
bool sfc3 = sfc4;
if (sfc3)
{
(sfc3 = (_uposition.y < 1.05999994));
}
(sfc0 = (!sfc3));
}
if (sfc0)
{
float4 sd5f = f_cella_int((196 + sd40));
float sd60 = smoothstep(-0.349999994, 0.600000024, sd5f.w);
if ((sd60 > 0.00999999978))
{
float2 sd61 = vec2_ctor((abs(_uposition.x) - abs(sd5f.x)), (_uposition.y - sd5f.y));
float sd62 = (((((sd60 * 0.850000024) * smoothstep(0.879999995, 1.08000004, _uposition.y)) * smoothstep(-0.0500000007, -0.129999995, sd61.y)) * smoothstep(0.0450000018, -0.0199999996, (sd61.x + (0.119999997 * min(0.0, (sd61.y + 0.129999995)))))) * (1.0 - smoothstep(0.0, 0.800000012, f_pesoOsso((15.0 + (19.0 * sd39))))));
int sd63 = int_ctor((sc5b.y + 0.5));
float4 sd64 = vec4_ctor(_uposition, 1.0);
float4 sd65 = lerp(gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(30, sd63), 0), gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(33, sd63), 0), smoothstep(1.10000002, 1.29999995, _uposition.y));
float4 sd66 = lerp(gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(31, sd63), 0), gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(34, sd63), 0), smoothstep(1.10000002, 1.29999995, _uposition.y));
float4 sd67 = lerp(gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(32, sd63), 0), gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(35, sd63), 0), smoothstep(1.10000002, 1.29999995, _uposition.y));
(sd32 = lerp(sd32, vec3_ctor(dot(sd65, sd64), dot(sd66, sd64), dot(sd67, sd64)), sd62));
(sd33 = lerp(sd33, vec3_ctor(dot(sd65.xyz, sd31), dot(sd66.xyz, sd31), dot(sd67.xyz, sd31)), sd62));
}
}
}
f_saleCapo_float4_float4_float4(sd2e, sd2f, sd30, sd36, sd32);
if (sd38)
{
float sd68 = {0.0};
bool sfc5 = (sd36 > 2.5);
if (sfc5)
{
(sfc5 = (sd36 < 3.5));
}
if (sfc5)
{
float sfc6 = {0};
if ((_uposition.x < 0.0))
{
(sfc6 = -1.0);
}
else
{
(sfc6 = 1.0);
}
float3 sd69 = vec3_ctor((_uposition.x - (sfc6 * 0.108999997)), 0.0, (_uposition.z - 0.00400000019));
(sd69 /= max(length(sd69), 0.00999999978));
bool sfc7 = (sc5b.x > 24.5);
if (sfc7)
{
(sfc7 = (sc5b.x < 29.5));
}
if (sfc7)
{
(sd32 += (vec3_ctor(dot(sd2e.xyz, sd69), dot(sd2f.xyz, sd69), dot(sd30.xyz, sd69)) * f_pGamba_float4(_uposition, f_cella_int((194 + sd40)), sd3f)));
}
(sd68 = (f_pAnca_float4(_uposition, f_cella_int((212 + sd40)), sd3f) * smoothstep(0.860000014, 0.800000012, _uposition.y)));
}
else
{
if ((abs(_uposition.x) < 0.340000004))
{
(sd68 = ((f_pSpalla_float4(_uposition, f_cella_int((196 + sd40)), sd3f) * smoothstep(0.340000004, 0.289999992, abs(_uposition.x))) + (f_pVita_float4(_uposition, f_cella_int(214), sd3f) * smoothstep(0.239999995, 0.200000003, abs(_uposition.x)))));
}
}
(sd32 += ((normalize(sd33) * length(sd2e.xyz)) * sd68));
}
else
{
bool sfca = (sc5b.w > 31.5);
if (sfca)
{
(sfca = (sd36 == 3.0));
}
bool sfc9 = sfca;
if (sfc9)
{
(sfc9 = (sc5b.x > 24.5));
}
bool sfc8 = sfc9;
if (sfc8)
{
(sfc8 = (sc5b.x < 29.5));
}
if (sfc8)
{
float sfcb = {0};
if ((_uposition.x < 0.0))
{
(sfcb = -1.0);
}
else
{
(sfcb = 1.0);
}
float3 sd6a = vec3_ctor((_uposition.x - (sfcb * 0.108999997)), 0.0, (_uposition.z - 0.00400000019));
(sd6a /= max(length(sd6a), 0.00999999978));
(sd32 += (vec3_ctor(dot(sd2e.xyz, sd6a), dot(sd2f.xyz, sd6a), dot(sd30.xyz, sd6a)) * f_pGambaLontana_float4(_uposition, f_cella_int((194 + sd40)))));
}
}
}
void f_battito_float4_float4_float4(inout float4 sd6d, inout float4 sd6e, inout float4 sd6f)
{
bool sfcd = (sc5b.w != 8.0);
if ((!sfcd))
{
(sfcd = (_uposition.z < 0.0399999991));
}
bool sfcc = sfcd;
if ((!sfcc))
{
(sfcc = (_uposition.y < 1.63));
}
if (sfcc)
{
return;
}
bool sfce = (_uuvp.x > 0.200000003);
if (sfce)
{
(sfce = (_uuvp.y > 0.870000005));
}
bool sd70 = sfce;
float sd71 = dot(_upesi4, vec4_ctor((abs((sc5e - 55.5)) < float4(0.600000024, 0.600000024, 0.600000024, 0.600000024))));
int sfcf = {0};
if ((_uposition.x < 0.0))
{
(sfcf = 3);
}
else
{
(sfcf = 0);
}
int sd72 = sfcf;
bool sfd0 = sd70;
if ((!sfd0))
{
(sfd0 = (sd71 > 0.0));
}
if (sfd0)
{
float3 sd73 = vec3_ctor(f_cella_int(39).z, f_cella_int(40).z, f_cella_int(41).z);
float3 sd74 = vec3_ctor(f_cella_int((165 + sd72)).y, f_cella_int((166 + sd72)).y, f_cella_int((167 + sd72)).y);
float sd75 = (dot(sd73, sd74) / max(9.99999975e-05, dot(sd73, sd73)));
float sd76 = smoothstep(0.189999998, 0.550000012, sd75);
if (sd70)
{
(sd6b = sd75);
}
float3 sfd1 = {0, 0, 0};
if (sd70)
{
(sfd1 = (sd73 * 0.00159999996));
}
else
{
(sfd1 = (vec3_ctor(f_cella_int(39).y, f_cella_int(40).y, f_cella_int(41).y) * (0.00240000011 * sd71)));
}
float3 sd77 = sfd1;
(sd6d.w -= (sd77.x * sd76));
(sd6e.w -= (sd77.y * sd76));
(sd6f.w -= (sd77.z * sd76));
}
else
{
float sd78 = dot(_upesi4, vec4_ctor((abs((sc5e - 58.5)) < float4(0.600000024, 0.600000024, 0.600000024, 0.600000024))));
float sd79 = dot(_upesi4, vec4_ctor((abs((sc5e - 60.5)) < float4(0.600000024, 0.600000024, 0.600000024, 0.600000024))));
if (((sd78 + sd79) > 0.00999999978))
{
int sfd2 = {0};
if ((sd78 > sd79))
{
(sfd2 = 174);
}
else
{
(sfd2 = 180);
}
int sd7a = (sfd2 + sd72);
float3 sd7b = vec3_ctor(f_cella_int(39).y, f_cella_int(40).y, f_cella_int(41).y);
float3 sd7c = (vec3_ctor(f_cella_int(sd7a).w, f_cella_int((sd7a + 1)).w, f_cella_int((sd7a + 2)).w) - vec3_ctor(f_cella_int(39).w, f_cella_int(40).w, f_cella_int(41).w));
(sd6b = (clamp(((1000.0 * dot(sd7c, sd7b)) / max(9.99999975e-05, dot(sd7b, sd7b))), -6.0, 8.0) * max(sd78, sd79)));
}
}
}
float3 f_spinta_float4(in float3 sd7e, in float4 sd7f, in float3 sd80)
{
(sd7e *= vec3_ctor(sd80.x, 1.0, sd80.y));
(sd7e.y = (1.61899996 + ((sd7e.y - sd80.z) * sd80.y)));
float sd81 = ((smoothstep(0.0450000018, 0.0850000009, sd7e.z) * smoothstep(1.57200003, 1.59000003, sd7e.y)) * (1.0 - smoothstep(1.73500001, 1.755, sd7e.y)));
if ((sd81 <= 0.0))
{
return float3(0.0, 0.0, 0.0);
}
(sd7e = (vec3_ctor(sd7e.x, (sd7e.y - 1.60000002), sd7e.z) * 1000.0));
float3 sd82 = {0.0, 0.0, 0.0};
{
float3 sd83 = ((((sd7f.x * float3(5.0, 5.19999981, -3.20000005)) + (sd7f.y * float3(2.0, 0.400000006, -1.20000005))) + (sd7f.z * float3(2.5999999, -1.79999995, -1.39999998))) + (sd7f.w * float3(-0.600000024, -1.39999998, 0.0)));
float sd84 = ((sd7e.y - 18.0) * 0.100000001);
float sd85 = ((sd7e.x - 25.0) * 0.0909100026);
(sd82 += (sd83 * exp((((-sd85) * sd85) - (sd84 * sd84)))));
(sd85 = ((sd7e.x + 25.0) * 0.0909100026));
(sd82 += ((sd83 * float3(-1.0, 1.0, 1.0)) * exp((((-sd85) * sd85) - (sd84 * sd84)))));
}
{
float3 sd86 = ((sd7f.x * float3(2.20000005, 1.0, -1.0)) + (sd7f.z * float3(1.0, 0.0, -0.5)));
float sd87 = ((sd7e.y - 17.0) * 0.111110002);
float sd88 = ((sd7e.x - 13.0) * 0.111110002);
(sd82 += (sd86 * exp((((-sd88) * sd88) - (sd87 * sd87)))));
(sd88 = ((sd7e.x + 13.0) * 0.111110002));
(sd82 += ((sd86 * float3(-1.0, 1.0, 1.0)) * exp((((-sd88) * sd88) - (sd87 * sd87)))));
}
{
float3 sd89 = (sd7f.x * float3(0.0, -0.699999988, -0.800000012));
float sd8a = ((sd7e.y - 17.0) * 0.111110002);
float sd8b = ((sd7e.x - 0.0) * 0.100000001);
(sd82 += ((sd89 * float3(0.0, 1.0, 1.0)) * exp((((-sd8b) * sd8b) - (sd8a * sd8a)))));
}
{
float3 sd8c = ((sd7f.y * float3(0.0, 3.4000001, -1.39999998)) + (sd7f.w * float3(0.0, -1.20000005, -0.699999988)));
float sd8d = ((sd7e.y - 23.0) * 0.166669995);
float sd8e = ((sd7e.x - 0.0) * 0.0714299977);
(sd82 += ((sd8c * float3(0.0, 1.0, 1.0)) * exp((((-sd8e) * sd8e) - (sd8d * sd8d)))));
}
{
float3 sd8f = ((sd7f.y * float3(0.0, 0.899999976, -1.20000005)) + (sd7f.w * float3(0.0, 1.39999998, -0.800000012)));
float sd90 = ((sd7e.y - 9.0) * 0.142859995);
float sd91 = ((sd7e.x - 0.0) * 0.0714299977);
(sd82 += ((sd8f * float3(0.0, 1.0, 1.0)) * exp((((-sd91) * sd91) - (sd90 * sd90)))));
}
{
float3 sd92 = ((sd7f.x * float3(1.20000005, 4.19999981, 3.5999999)) + (sd7f.y * float3(0.0, 1.20000005, 1.0)));
float sd93 = ((sd7e.y - 50.0) * 0.0714299977);
float sd94 = ((sd7e.x - 42.0) * 0.0666700006);
(sd82 += (sd92 * exp((((-sd94) * sd94) - (sd93 * sd93)))));
(sd94 = ((sd7e.x + 42.0) * 0.0666700006));
(sd82 += ((sd92 * float3(-1.0, 1.0, 1.0)) * exp((((-sd94) * sd94) - (sd93 * sd93)))));
}
{
float3 sd95 = ((sd7f.x * float3(0.0, 0.0, -1.29999995)) + (sd7f.y * float3(0.0, 0.0, -0.400000006)));
float sd96 = ((sd7e.y - 33.0) * 0.0909100026);
float sd97 = ((sd7e.x - 31.0) * 0.222220004);
(sd82 += (sd95 * exp((((-sd97) * sd97) - (sd96 * sd96)))));
(sd97 = ((sd7e.x + 31.0) * 0.222220004));
(sd82 += ((sd95 * float3(-1.0, 1.0, 1.0)) * exp((((-sd97) * sd97) - (sd96 * sd96)))));
}
{
float3 sd98 = ((sd7f.x * float3(1.20000005, 0.800000012, 0.0)) + (sd7f.y * float3(0.400000006, 0.5, 0.0)));
float sd99 = ((sd7e.y - 42.0) * 0.142859995);
float sd9a = ((sd7e.x - 15.0) * 0.166669995);
(sd82 += (sd98 * exp((((-sd9a) * sd9a) - (sd99 * sd99)))));
(sd9a = ((sd7e.x + 15.0) * 0.166669995));
(sd82 += ((sd98 * float3(-1.0, 1.0, 1.0)) * exp((((-sd9a) * sd9a) - (sd99 * sd99)))));
}
{
float3 sd9b = (((sd7f.x * float3(0.0, 1.89999998, 0.699999988)) + (sd7f.y * float3(0.0, 0.800000012, 0.300000012))) + (sd7f.w * float3(0.0, 1.10000002, 0.300000012)));
float sd9c = ((sd7e.y - 74.0) * 0.166669995);
float sd9d = ((sd7e.x - 33.0) * 0.0769200027);
(sd82 += (sd9b * exp((((-sd9d) * sd9d) - (sd9c * sd9c)))));
(sd9d = ((sd7e.x + 33.0) * 0.0769200027));
(sd82 += ((sd9b * float3(-1.0, 1.0, 1.0)) * exp((((-sd9d) * sd9d) - (sd9c * sd9c)))));
}
{
float3 sd9e = ((sd7f.z * float3(-0.800000012, 1.60000002, 0.600000024)) + (sd7f.w * float3(-1.79999995, -1.60000002, 1.0)));
float sd9f = ((sd7e.y - 98.0) * 0.111110002);
float sda0 = ((sd7e.x - 7.0) * 0.142859995);
(sd82 += (sd9e * exp((((-sda0) * sda0) - (sd9f * sd9f)))));
(sda0 = ((sd7e.x + 7.0) * 0.142859995));
(sd82 += ((sd9e * float3(-1.0, 1.0, 1.0)) * exp((((-sda0) * sda0) - (sd9f * sd9f)))));
}
{
float3 sda1 = ((sd7f.x * float3(0.0, 0.800000012, 0.300000012)) + (sd7f.w * float3(0.0, 1.0, 0.800000012)));
float sda2 = ((sd7e.y - -2.0) * 0.111110002);
float sda3 = ((sd7e.x - 0.0) * 0.0714299977);
(sd82 += ((sda1 * float3(0.0, 1.0, 1.0)) * exp((((-sda3) * sda3) - (sda2 * sda2)))));
}
return ((sd82 * sd81) * 0.00100000005);
}
void f_mimica(inout float3 sda5, inout float3 sda6)
{
bool sfd4 = (sc5b.w > 63.5);
if ((!sfd4))
{
(sfd4 = (sda5.y < 1.5));
}
bool sfd3 = sfd4;
if ((!sfd3))
{
(sfd3 = (sda5.z < 0.0299999993));
}
if (sfd3)
{
return;
}
float sda7 = mod_emu((sc5b.w + 0.100000001), 32.0);
bool sfd7 = (sda7 > 8.0);
if (sfd7)
{
(sfd7 = (sda7 < 9.0));
}
bool sfd6 = sfd7;
if (sfd6)
{
(sfd6 = (_uuvp.x < 0.360000014));
}
bool sfd5 = sfd6;
if (sfd5)
{
(sfd5 = (_uuvp.y > 0.600000024));
}
if (sfd5)
{
if ((sda5.y < 1.64999998))
{
(sda5.z -= 0.00249999994);
}
return;
}
bool sfd9 = (sda7 > 8.0);
if (sfd9)
{
(sfd9 = (sda7 < 9.0));
}
bool sfd8 = sfd9;
if ((!sfd8))
{
bool sfda = (sda7 > 20.0);
if (sfda)
{
(sfda = (sda7 < 21.0));
}
(sfd8 = sfda);
}
if ((!sfd8))
{
return;
}
int sda8 = int_ctor((sc5b.y + 0.5));
float4 sda9 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(222, sda8), 0);
if ((dot(sda9, sda9) < 9.99999975e-05))
{
return;
}
float3 sdaa = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(223, sda8), 0).xyz;
float3 sdab = f_spinta_float4(sda5, sda9, sdaa);
if ((dot(sdab, sdab) < 9.99999996e-12))
{
return;
}
if ((sc5b.w < 31.5))
{
float3 sfdb = {0, 0, 0};
if ((abs(sda6.y) < 0.899999976))
{
(sfdb = vec3_ctor(sda6.z, 0.0, (-sda6.x)));
}
else
{
(sfdb = float3(1.0, 0.0, 0.0));
}
float3 sdac = normalize(sfdb);
float3 sdad = cross(sda6, sdac);
float3 sdae = cross((sdac + ((f_spinta_float4((sda5 + (sdac * 0.00150000001)), sda9, sdaa) - sdab) / 0.00150000001)), (sdad + ((f_spinta_float4((sda5 + (sdad * 0.00150000001)), sda9, sdaa) - sdab) / 0.00150000001)));
(sda6 = normalize(sdae));
}
(sda5 += sdab);
}
float3 f_filoGonna(in float3 sdb1, in float3 sdb2, in float sdb3, in float sdb4, inout float3 sdb5)
{
float3 sdb6 = normalize((float3(0.0, -1.0, 0.0) + (sdb2 * 0.100000001)));
float sdb7 = (sdb4 - sdb3);
float sdb8 = (0.5 * (sdb7 + sqrt(((sdb7 * sdb7) + 0.000899999985))));
(sdb5 = normalize(lerp(sdb2, sdb6, smoothstep(-0.0500000007, 0.0500000007, sdb7))));
return ((sdb1 + (sdb2 * (sdb4 - sdb8))) + (sdb6 * sdb8));
}
float3 f_stendi__sGambe_0(in _sGambe_0 sdba, in float sdbb, in float sdbc)
{
float sdbd = sin(sdbb);
float sdbe = cos(sdbb);
float sdbf = clamp((sdbc / 0.400000006), 0.0, 1.20000005);
float s107e = ((sdbc - (0.400000006 * sdba._usc)) / 0.0700000003);
float sdc0 = ((lerp(0.108000003, 0.0900000036, min(sdbf, 1.0)) * sdba._usc) + ((0.0320000015 * sdba._usc) * exp((-(s107e * s107e)))));
float sdc1 = (sdba._uD + sdc0);
float sdc2 = ((sdc1 * sign(sdbd)) * pow((abs(sdbd) + 9.99999975e-06), 0.850000024));
float sdc3 = clamp((0.5 + ((0.5 * sdc2) / sdba._uD)), 0.0, 1.0);
float3 sdc4 = {0, 0, 0};
float3 sdc5 = {0, 0, 0};
float3 sdc6 = f_filoGonna(sdba._uh0, sdba._ud0, sdba._ul0, sdbc, sdc4);
float3 sdc7 = f_filoGonna(sdba._uh1, sdba._ud1, sdba._ul1, sdbc, sdc5);
float3 sdc8 = normalize(lerp(sdc4, sdc5, sdc3));
float3 sdc9 = normalize(cross(sdc8, sdba._uX));
float sdca = (sign(sdbe) * pow((abs(sdbe) + 9.99999975e-06), 0.699999988));
float sdcb = (1.0 - min(1.0, ((sdc2 * sdc2) / (sdba._uD * sdba._uD))));
float sdcc = smoothstep(0.800000012, 1.0, abs(sdbd));
float sdcd = (((((0.00400000019 + (0.0130000003 * sdbf)) * ((0.550000012 + (0.699999988 * sin(((sdbb * 13.0) + 1.29999995)))) + (0.349999994 * sin(((sdbb * 21.0) + (sdbc * 5.0)))))) * (1.0 - (0.449999988 * sdcc))) * smoothstep(0.0, 0.140000001, sdbc)) + (sdba._uorlo * (1.0 - (0.600000024 * sdcc))));
float3 sdce = (((lerp(sdc6, sdc7, sdc3) + (sdba._uX * (sdc2 - clamp(sdc2, (-sdba._uD), sdba._uD)))) + (sdc9 * ((sdca * sdc0) + ((((step(0.0, sdbe) * -0.300000012) * max(0.0, (sdba._uD - (sdc0 * 0.800000012)))) * sdcb) * min(sdbf, 1.0))))) + (((sdc9 * sdca) + (sdba._uX * sdbd)) * sdcd));
(sdce.y -= ((((((0.0350000001 + (0.0549999997 * sdbf)) * sdba._usc) * sdcc) * sdcc) * sdbf) * (1.0 - smoothstep(0.300000012, 0.899999976, (-sdc8.y)))));
(sdce.y = max(sdce.y, ((sdba._uterra + 0.0120000001) + (0.400000006 * abs(sdcd)))));
return sdce;
}
void f_drappeggia_float4(in float4 sdd0, in float3 sdd1, inout float3 sdd2, inout float3 sdd3)
{
bool sfde = (sc5b.w > 63.5);
if ((!sfde))
{
(sfde = (dot(sdd0, sdd0) < 9.99999972e-10));
}
bool sfdd = sfde;
if ((!sfdd))
{
(sfdd = (_uposition.y > 0.985000014));
}
bool sfdc = sfdd;
if ((!sfdc))
{
(sfdc = (abs(_uposition.x) > 0.400000006));
}
if (sfdc)
{
return;
}
float sdd4 = floor((sc5b.z + 0.5));
bool sfdf = (sdd4 > 254.5);
if ((!sfdf))
{
(sfdf = (abs((mod_emu(sdd4, 16.0) - 5.0)) > 0.5));
}
if (sfdf)
{
return;
}
int sdd5 = int_ctor((sc5b.y + 0.5));
_sGambe_0 sdd6 = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(sdd6._uh0 = f_osso_int_int(6, sdd5, float3(-0.0909999982, 0.894999981, 0.0)));
(sdd6._uh1 = f_osso_int_int(2, sdd5, float3(0.0909999982, 0.894999981, 0.0)));
float3 sdd7 = f_osso_int_int(6, sdd5, float3(-0.108999997, 0.497000009, 0.0149999997));
float3 sdd8 = f_osso_int_int(2, sdd5, float3(0.108999997, 0.497000009, 0.0149999997));
float3 sdd9 = normalize((f_osso_int_int(0, sdd5, float3(0.0, 1.20000005, 0.0)) - f_osso_int_int(0, sdd5, float3(0.0, 0.899999976, 0.0))));
(sdd6._ud0 = (sdd7 - sdd6._uh0));
(sdd6._ud1 = (sdd8 - sdd6._uh1));
(sdd6._ul0 = length(sdd6._ud0));
(sdd6._ul1 = length(sdd6._ud1));
(sdd6._ud0 /= sdd6._ul0);
(sdd6._ud1 /= sdd6._ul1);
float sdda = smoothstep(0.879999995, 0.5, min(dot(sdd6._ud0, (-sdd9)), dot(sdd6._ud1, (-sdd9))));
if ((sdda < 0.00400000019))
{
return;
}
(sdd6._uX = (sdd6._uh1 - sdd6._uh0));
(sdd6._usc = (length(sdd6._uX) / 0.181999996));
(sdd6._uX = normalize(sdd6._uX));
float sddb = (((0.894999981 - _uposition.y) * 1.15999997) * sdd6._usc);
float sddc = atan_emu(_uposition.x, ((_uposition.z + 0.0120000001) * 1.08000004));
float sddd = (sdda * smoothstep(0.985000014, 0.839999974, _uposition.y));
(sdd6._uD = (0.5 * lerp(length((sdd6._uh1 - sdd6._uh0)), max((0.109999999 * sdd6._usc), dot((sdd8 - sdd7), sdd6._uX)), clamp((sddb / 0.400000006), 0.0, 1.0))));
(sdd6._uterra = (min(f_osso_int_int(7, sdd5, float3(-0.116999999, 0.101999998, -0.0149999997)).y, f_osso_int_int(3, sdd5, float3(0.116999999, 0.101999998, -0.0149999997)).y) - (0.100000001 * sdd6._usc)));
{
float sdde = clamp(((0.899999976 - _uposition.y) / 0.449999988), 0.0, 1.0);
float sddf = length(_uposition.xz);
(sdd6._uorlo = clamp((sddf - (1.0 / length(vec2_ctor((sin(sddc) / lerp(0.25, 0.340000004, sdde)), (cos(sddc) / lerp(0.204999998, 0.300000012, sdde)))))), -0.0120000001, 0.0160000008));
}
float3 sde0 = f_stendi__sGambe_0(sdd6, sddc, sddb);
float3 sde1 = (f_stendi__sGambe_0(sdd6, (sddc + 0.0199999996), sddb) - sde0);
float3 sde2 = (f_stendi__sGambe_0(sdd6, sddc, (sddb + 0.00800000038)) - sde0);
float3 sde3 = normalize(cross(sde2, sde1));
float3 sde4 = vec3_ctor(cos(sddc), 0.0, (-sin(sddc)));
(sde3 = normalize((sde3 + ((normalize(sde1) * dot(sdd1, sde4)) * 0.550000012))));
(sdd3 = lerp(sdd3, sde0, sddd));
(sdd2 = normalize(lerp(normalize(sdd2), sde3, sddd)));
}
void f_orla_float4_float4_float4(in float4 sde6, in float4 sde7, in float4 sde8, inout float3 sde9, inout float3 sdea)
{
bool sfe0 = (sc5b.w > 63.5);
if ((!sfe0))
{
(sfe0 = (dot(sde6, sde6) < 9.99999972e-10));
}
if (sfe0)
{
return;
}
float sdeb = (mod_emu((sc5b.w + 0.100000001), 32.0) - 0.100000001);
float sdec = floor((sc5b.z + 0.5));
float sfe1 = {0};
if ((sdec > 254.5))
{
(sfe1 = 9.0);
}
else
{
(sfe1 = f_capoBase(mod_emu(sdec, 16.0)));
}
float sded = sfe1;
float sdee = {0.0};
float sdef = {0.00400000019};
float sdf0 = {0.0};
float sdf1 = {1.0};
bool sdf2 = {false};
float4 sdf3 = {0, 0, 0, 0};
float sdf4 = abs(_uposition.x);
float sdf5 = _uposition.y;
bool sfe3 = (sc5b.w < 31.5);
if (sfe3)
{
(sfe3 = (sc5b.x == 15.0));
}
bool sfe2 = sfe3;
if (sfe2)
{
bool sfe4 = (sded == 2.0);
if ((!sfe4))
{
(sfe4 = (sded == 5.0));
}
(sfe2 = sfe4);
}
if (sfe2)
{
float3 sdf6 = {0.0, 0.0, 0.0};
bool sfe7 = (sded == 2.0);
if (sfe7)
{
(sfe7 = (sdf5 < 0.99000001));
}
bool sfe6 = sfe7;
if (sfe6)
{
(sfe6 = (sdf4 < 0.239999995));
}
bool sfe5 = sfe6;
if (sfe5)
{
(sfe5 = (_uposition.z < -0.0489999987));
}
if (sfe5)
{
float sdf7 = lerp(f_cella_int(213).w, f_cella_int(212).w, smoothstep(-0.075000003, 0.075000003, _uposition.x));
float sdf8 = _uposition.z;
float sdf9 = (((smoothstep(0.360000014, 1.22000003, sdf7) * (1.0 - smoothstep(0.850000024, 0.99000001, sdf5))) * (1.0 - smoothstep(-0.134000003, -0.0489999987, sdf8))) * (1.0 - smoothstep(0.209999993, 0.239999995, sdf4)));
(sdf6 = (vec3_ctor((-0.0590000004 * _uposition.x), 0.00400000019, (-0.0820000023 * sdf8)) * sdf9));
}
else
{
bool sfea = (sdf4 > 0.0350000001);
if (sfea)
{
(sfea = (sdf4 < 0.239999995));
}
bool sfe9 = sfea;
if (sfe9)
{
(sfe9 = (sdf5 > 1.04499996));
}
bool sfe8 = sfe9;
if (sfe8)
{
(sfe8 = (sdf5 < 1.28499997));
}
if (sfe8)
{
int sfeb = {0};
if ((_uposition.x < 0.0))
{
(sfeb = 1);
}
else
{
(sfeb = 0);
}
int sdfa = sfeb;
float sdfb = f_cella_int((212 + sdfa)).w;
float sdfc = f_cella_int((192 + sdfa)).w;
float sdfd = _uposition.z;
float sdfe = smoothstep(0.340000004, 1.22000003, sdfb);
float sdff = smoothstep(0.379999995, 1.54999995, sdfc);
float se00 = (smoothstep(0.0350000001, 0.105999999, sdf4) * (1.0 - smoothstep(0.203999996, 0.239999995, sdf4)));
float se01 = ((se00 * smoothstep(1.04499996, 1.09500003, sdf5)) * (1.0 - smoothstep(1.20500004, 1.28499997, sdf5)));
float sfec = {0};
bool sfed = (sded == 2.0);
if (sfed)
{
bool sfee = (sdeb == 1.0);
if ((!sfee))
{
(sfee = (sdeb == 3.0));
}
(sfed = sfee);
}
if (sfed)
{
(sfec = 1.0);
}
else
{
(sfec = 0.0);
}
float se02 = sfec;
float sfef = {0};
if ((sded == 5.0))
{
(sfef = 0.620000005);
}
else
{
(sfef = 1.0);
}
float se03 = sfef;
float se04 = smoothstep(-0.0949999988, 0.0820000023, sdfd);
float se05 = (((((1.10899997 + (0.270000011 * (sdf4 - 0.100000001))) - (0.0120000001 * se02)) + (0.0240000002 * sdff)) - ((0.0209999997 * sdfe) * se04)) + (0.119999997 * sdfd));
float se06 = (sdf5 - se05);
float se07 = (1.0 - smoothstep(0.0, (0.0340000018 + (0.0120000001 * se02)), abs(se06)));
float se08 = (1.0 - smoothstep(0.0, 0.0340000018, abs(((se06 - 0.0659999996) + (0.119999997 * sdfd)))));
float se09 = (sdfe * (0.219999999 + (0.779999971 * se04)));
float se0a = ((sdff * (0.819999993 - (0.370000005 * se04))) * (1.0 - (0.439999998 * sdfe)));
float se0b = ((se01 * se03) * ((((0.00520000001 * se09) + (0.00439999998 * se0a)) * se07) + (((0.00249999994 * se09) + (0.00340000005 * se0a)) * se08)));
float se0c = (((se01 * se03) * ((0.00300000003 * se09) + (0.00200000009 * se0a))) * se07);
(sdf6 = vec3_ctor(((_uposition.x * 5.0) * se0b), se0c, ((sdfd * 5.0) * se0b)));
}
else
{
bool sff1 = (sdf4 > 0.25);
if (sff1)
{
(sff1 = (sdf5 > 1.03999996));
}
bool sff0 = sff1;
if (sff0)
{
(sff0 = (sdf5 < 1.46000004));
}
if (sff0)
{
int sff2 = {0};
if ((_uposition.x < 0.0))
{
(sff2 = 1);
}
else
{
(sff2 = 0);
}
int se0d = sff2;
float4 se0e = f_cella_int((192 + se0d));
float3 se0f = normalize(((se0e.xyz - f_cella_int((196 + se0d)).xyz) + float3(0.0, 9.99999997e-07, 0.0)));
float3 se10 = (_uposition - se0e.xyz);
float se11 = dot(se10, se0f);
float3 se12 = (se10 - (se11 * se0f));
float3 se13 = (se12 / max(length(se12), 0.00100000005));
float se14 = se0e.w;
float se15 = dot(se13, f_cella_int((208 + se0d)).xyz);
float se16 = (((smoothstep(0.280000001, 1.39999998, se14) * smoothstep(0.25, 0.300000012, sdf4)) * smoothstep(1.03999996, 1.09000003, sdf5)) * (1.0 - smoothstep(1.40999997, 1.46000004, sdf5)));
float se17 = smoothstep(-0.180000007, 0.850000024, se15);
float se18 = (1.0 - smoothstep(0.0, 0.0850000009, abs(se11)));
float se19 = (1.0 - smoothstep(0.0, 0.0560000017, abs((abs(se11) - 0.0930000022))));
float se1a = ((se17 * ((0.00200000009 * se19) - (0.00249999994 * se18))) + (((1.0 - se17) * 0.00179999997) * se18));
float se1b = (1.0 - smoothstep(0.0, 0.061999999, abs((se11 + 0.123000003))));
float se1c = (smoothstep(-0.170000002, -0.075000003, se11) * (0.00200000009 + (0.00400000019 * se17)));
float3 sff3 = {0, 0, 0};
if ((sded == 2.0))
{
(sff3 = (se13 * se1a));
}
else
{
(sff3 = ((se13 * (0.00300000003 * se1b)) - (se0f * se1c)));
}
(sdf6 = (se16 * sff3));
}
}
}
(sdea += vec3_ctor(dot(sde6.xyz, sdf6), dot(sde7.xyz, sdf6), dot(sde8.xyz, sdf6)));
}
bool sff4 = (sded == 13.0);
if (sff4)
{
bool sff6 = (sc5b.x >= 15.0);
if (sff6)
{
(sff6 = (sc5b.x < 20.0));
}
bool sff5 = sff6;
if ((!sff5))
{
(sff5 = (sc5b.x >= 64.0));
}
(sff4 = sff5);
}
if (sff4)
{
(sded = 0.0);
}
bool sff7 = (sded < 0.5);
if (sff7)
{
bool sff9 = (sc5b.x >= 15.0);
if (sff9)
{
(sff9 = (sc5b.x < 20.0));
}
bool sff8 = sff9;
if ((!sff8))
{
(sff8 = (sc5b.x >= 64.0));
}
(sff7 = sff8);
}
bool se1d = sff7;
bool s1001 = se1d;
if (s1001)
{
(s1001 = (sc5b.x == 15.0));
}
bool s1000 = s1001;
if (s1000)
{
bool s1003 = (sc5b.w == 0.0);
if ((!s1003))
{
(s1003 = (sc5b.w == 15.0));
}
bool s1002 = s1003;
if ((!s1002))
{
(s1002 = (sc5b.w == 16.0));
}
(s1000 = s1002);
}
bool sfff = s1000;
if (sfff)
{
(sfff = (_uvVia < 5.0));
}
bool sffe = sfff;
if (sffe)
{
(sffe = (sdf4 > 0.270000011));
}
bool sffd = sffe;
if (sffd)
{
(sffd = (sdf4 < 0.569999993));
}
bool sffc = sffd;
if (sffc)
{
(sffc = (sdf5 > 1.03499997));
}
bool sffb = sffc;
if (sffb)
{
(sffb = (sdf5 < 1.38));
}
bool sffa = sffb;
if (sffa)
{
(sffa = (f_cella_int(215).y >= 0.0));
}
if (sffa)
{
int s1004 = {0};
if ((_uposition.x < 0.0))
{
(s1004 = 193);
}
else
{
(s1004 = 192);
}
float4 se1e = f_cella_int(s1004);
float4 se1f = vec4_ctor(se1e.xyz, 1.0);
float3 se20 = vec3_ctor(dot(sde6, se1f), dot(sde7, se1f), dot(sde8, se1f));
float se21 = distance(sdea, se20);
float se22 = se1e.y;
float se23 = se1e.w;
float se24 = _uvVia;
float se25 = smoothstep(1.17999995, 1.23000002, se22);
float se26 = (smoothstep(0.550000012, 1.54999995, se23) * (1.0 - smoothstep(2.5, 5.0, se24)));
float se27 = (((smoothstep(0.270000011, 0.300000012, sdf4) * (1.0 - smoothstep(0.540000021, 0.569999993, sdf4))) * smoothstep(1.03499997, 1.05999994, sdf5)) * (1.0 - smoothstep(1.35000002, 1.38, sdf5)));
float se28 = lerp((-0.0900000036 * (1.0 - smoothstep(0.0289999992, 0.0680000037, se21))), (0.0549999997 * (1.0 - smoothstep(0.0149999997, 0.112000003, se21))), se25);
float se29 = ((se26 * se27) * se28);
(sdea = lerp(sdea, se20, se29));
}
bool s1006 = (sded == 3.0);
if (s1006)
{
(s1006 = (sc5b.x >= 25.0));
}
bool s1005 = s1006;
if (s1005)
{
(s1005 = (sc5b.x < 30.0));
}
bool se2a = s1005;
if ((sded < 2.5))
{
bool s100d = se1d;
if (s100d)
{
(s100d = (sc5b.x == 15.0));
}
bool s100c = s100d;
if (s100c)
{
(s100c = (sc5b.w < 31.5));
}
bool s100b = s100c;
if (s100b)
{
(s100b = (_uvVia < 8.0));
}
bool s100a = s100b;
if (s100a)
{
(s100a = (sdf5 > 1.07000005));
}
bool s1009 = s100a;
if (s1009)
{
(s1009 = (sdf5 < 1.53999996));
}
bool s1008 = s1009;
if (s1008)
{
bool s100f = (_uposition.z < -0.0199999996);
if ((!s100f))
{
(s100f = (sdf4 > 0.245000005));
}
bool s100e = s100f;
if ((!s100e))
{
bool s1011 = (sdf4 > 0.104999997);
if (s1011)
{
(s1011 = (_uposition.z < 0.0579999983));
}
bool s1010 = s1011;
if (s1010)
{
(s1010 = (sdf5 < 1.38));
}
(s100e = s1010);
}
(s1008 = s100e);
}
bool s1007 = s1008;
if (s1007)
{
(s1007 = (f_cella_int(215).y == -5.0));
}
if (s1007)
{
int s1012 = {0};
if ((_uposition.x < 0.0))
{
(s1012 = 1);
}
else
{
(s1012 = 0);
}
int se2b = s1012;
float4 se2c = f_cella_int((196 + se2b));
float4 se2d = f_cella_int((192 + se2b));
float se2e = abs(se2c.x);
float se2f = se2c.y;
float se30 = se2d.y;
float se31 = se2c.w;
float se32 = se2d.w;
float se33 = _uposition.z;
float se34 = _uvVia;
float se35 = sc5b.w;
float se36 = smoothstep(-0.680000007, 0.370000005, se31);
float se37 = smoothstep(0.180000007, 1.58000004, se32);
float s1013 = {0};
if ((se35 == 15.0))
{
(s1013 = 0.620000005);
}
else
{
(s1013 = 1.0);
}
float se38 = ((((1.0 - smoothstep(4.0, 8.0, se34)) * s1013) * smoothstep(1.07000005, 1.13, sdf5)) * (1.0 - smoothstep(1.46000004, 1.53999996, sdf5)));
float se39 = ((smoothstep(0.0, 0.0850000009, sdf4) * (1.0 - smoothstep(0.159999996, 0.245000005, sdf4))) * (1.0 - smoothstep(-0.104999997, -0.0199999996, se33)));
float se3a = ((((((sdf5 - se2f) + 0.112999998) + (0.519999981 * (se2e - sdf4))) - (0.0520000011 * se36)) + ((0.720000029 * (sdf4 - 0.109999999)) * (sdf4 - 0.109999999))) + (0.0189999994 * (se37 - 0.5)));
float se3b = ((se38 * se39) * ((0.00159999996 + (0.00319999992 * se36)) + (0.0013 * se37)));
float se3c = (se3b * ((1.0 - smoothstep(0.0, 0.0719999969, abs(se3a))) - (0.639999986 * (1.0 - smoothstep(0.0, 0.063000001, abs((se3a + 0.074000001)))))));
float se3d = (smoothstep(0.245000005, 0.310000002, sdf4) * (1.0 - smoothstep(0.49000001, 0.545000017, sdf4)));
float se3e = ((sdf5 - se30) - (0.910000026 * (abs(se2d.x) - sdf4)));
float3 se3f = vec3_ctor(0.0, 0.0, (-se3c));
if ((sdf4 < 0.245000005))
{
float se40 = (se3a / 0.0719999969);
float se41 = ((se3a + 0.074000001) / 0.063000001);
float se42 = ((6.0 * se3b) * ((((0.639999986 * se41) * max(0.0, (1.0 - abs(se41)))) / 0.063000001) - ((se40 * max(0.0, (1.0 - abs(se40)))) / 0.0719999969)));
float se43 = ((((se38 * smoothstep(0.104999997, 0.157000005, sdf4)) * (1.0 - smoothstep(0.189999998, 0.234999999, sdf4))) * smoothstep(-0.151999995, -0.0649999976, se33)) * (1.0 - smoothstep(0.00300000003, 0.0579999983, se33)));
float se44 = ((((1.16400003 + (0.0610000007 * se36)) - (0.0250000004 * se37)) - (0.460000008 * se33)) - ((0.839999974 * se33) * se33));
float se45 = ((sdf5 - se44) / 0.0920000002);
float se46 = max(0.0, (1.0 - (se45 * se45)));
float se47 = (se43 * ((1.0 - (0.560000002 * se36)) + (0.219999999 * se37)));
float se48 = (0.00109999999 - (0.00680000009 * se45));
float se49 = (((se47 * se46) * se46) * se48);
float se4a = (((se47 * se46) * ((-0.00680000009 * se46) - ((4.0 * se45) * se48))) / 0.0920000002);
float se4b = sign(_uposition.x);
(se3f.x += (se4b * se49));
float3 se4c = ((vec3_ctor((se4b * (-0.519999981 + (1.44000006 * (sdf4 - 0.109999999)))), 1.0, 0.0) * ((-_unormal.z) * se42)) + (vec3_ctor(0.0, 1.0, (0.460000008 + (1.67999995 * se33))) * ((_unormal.x * se4b) * se4a)));
(se4c -= (_unormal * dot(_unormal, se4c)));
(sde9 -= vec3_ctor(dot(sde6.xyz, se4c), dot(sde7.xyz, se4c), dot(sde8.xyz, se4c)));
}
if ((se3d > 0.0))
{
float3 se4d = normalize(((se2d.xyz - se2c.xyz) + float3(0.0, 9.99999997e-07, 0.0)));
float3 se4e = (_uposition - se2d.xyz);
float se4f = dot(se4e, se4d);
float3 se50 = (se4e - (se4f * se4d));
float se51 = (se4f + (0.200000003 * se33));
float se52 = (1.0 - smoothstep(0.0, 0.0839999989, abs(((se51 + 0.151999995) - (0.0350000001 * se36)))));
float se53 = (1.0 - smoothstep(0.0, 0.050999999, abs((abs(se51) - 0.0769999996))));
float se54 = (((se38 * se3d) * (1.0 - smoothstep(0.0850000009, 0.150000006, abs(se3e)))) * (((0.0320000015 * se36) * se52) + ((0.0320000015 * se37) * se53)));
(se3f += (se50 * se54));
}
(sdea += vec3_ctor(dot(sde6.xyz, se3f), dot(sde7.xyz, se3f), dot(sde8.xyz, se3f)));
}
bool s101a = se1d;
if (s101a)
{
(s101a = (sc5b.x == 15.0));
}
bool s1019 = s101a;
if (s1019)
{
(s1019 = (sc5b.w < 31.5));
}
bool s1018 = s1019;
if (s1018)
{
(s1018 = (_uvVia < 8.0));
}
bool s1017 = s1018;
if (s1017)
{
(s1017 = (sdf5 < 1.35000002));
}
bool s1016 = s1017;
if (s1016)
{
(s1016 = (_uposition.z < -0.0199999996));
}
bool s1015 = s1016;
if (s1015)
{
(s1015 = (sdf4 < 0.215000004));
}
bool s1014 = s1015;
if (s1014)
{
(s1014 = (f_cella_int(215).y == -5.0));
}
if (s1014)
{
float4 se55 = f_cella_int(212);
float se56 = f_cella_int(213).w;
float se57 = clamp((3.0999999 * (se55.w - se56)), -1.0, 1.0);
float se58 = (1.0 - smoothstep(1.77999997, 1.91999996, max(se55.w, se56)));
float s101b = {0};
if ((sc5b.w == 15.0))
{
(s101b = 0.579999983);
}
else
{
(s101b = 1.0);
}
float se59 = (((se58 * (1.0 - smoothstep(4.0, 8.0, _uvVia))) * s101b) * (1.0 - smoothstep(0.150000006, 0.215000004, sdf4)));
float se5a = (_uposition.x * se57);
float se5b = ((((sdf5 - 1.06299996) - (0.370000005 * se5a)) - (0.0860000029 * abs(se57))) / 0.112000003);
float se5c = max(0.0, (1.0 - (se5b * se5b)));
float se5d = ((se59 * smoothstep(0.0199999996, 0.140000001, (-_uposition.z))) * (0.00850000046 + (0.000899999985 * abs(se57))));
float se5e = ((se5d * se5c) * se5c);
float se5f = ((((-4.0 * se5d) * se5b) * se5c) / 0.112000003);
float se60 = (((se59 * smoothstep(0.0799999982, 0.133000001, (-_uposition.z))) * smoothstep(0.0860000029, 0.0960000008, se55.x)) * (1.0 - smoothstep(0.704999983, 1.14999998, sdf5)));
float se61 = smoothstep(0.0700000003, 0.167999998, sdf4);
float se62 = (se60 * (((-0.0299999993 + (0.0320000015 * se61)) - (0.00300000003 * smoothstep(0.806999981, 0.883000016, sdf5))) + (0.0350000001 * se5a)));
float se63 = ((((se60 * 0.0430000015) * (1.0 - se61)) * (1.0 - smoothstep(0.879999995, 1.05499995, sdf5))) - se5e);
float3 se64 = vec3_ctor(0.0, se62, se63);
(sdea += vec3_ctor(dot(sde6.xyz, se64), dot(sde7.xyz, se64), dot(sde8.xyz, se64)));
float3 se65 = (vec3_ctor((-0.370000005 * se57), 1.0, 0.0) * ((-_unormal.z) * se5f));
(se65 -= (_unormal * dot(_unormal, se65)));
(sde9 -= vec3_ctor(dot(sde6.xyz, se65), dot(sde7.xyz, se65), dot(sde8.xyz, se65)));
}
bool s101c = (sdf4 > 0.340000004);
if ((!s101c))
{
(s101c = (sdf5 > 1.05999994));
}
if (s101c)
{
return;
}
(sdee = (1.0 - smoothstep(0.800000012, 1.05999994, sdf5)));
float s101d = {0};
if ((sded < 0.5))
{
(s101d = 1.0);
}
else
{
float s101e = {0};
if ((sded < 1.5))
{
(s101e = 0.600000024);
}
else
{
(s101e = 0.550000012);
}
(s101d = s101e);
}
(sdee *= (sdee * s101d));
(sdf3 = f_cella_int(216));
(sdf0 = sdf3.w);
if (se1d)
{
float se66 = smoothstep(-0.0719999969, 0.0719999969, _uposition.x);
float se67 = lerp(f_cella_int(213).w, f_cella_int(212).w, se66);
float se68 = smoothstep(0.159999996, 1.55999994, se67);
float se69 = smoothstep(-0.0379999988, 0.105999999, _uposition.z);
float se6a = (1.0 - smoothstep(0.795000017, 1.04499996, sdf5));
float se6b = (se68 * se69);
float se6c = (1.0 - smoothstep(-0.115999997, 0.0350000001, _uposition.z));
float3 se6d = _uposition;
(se6d.x *= (1.0 + (se6a * (0.0209999997 + (0.0329999998 * se68)))));
(se6d.y += (se6a * (((0.0769999996 * se6b) - (0.0140000004 * se6c)) - 0.00700000022)));
(se6d.z += (se6a * (((0.0390000008 * se6b) + (0.00800000038 * se69)) + (0.00200000009 * se6c))));
float3 se6e = f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), se6d);
(sdea = lerp(sdea, se6e, (se6a * ((0.289999992 + (0.310000002 * se68)) + (0.319999993 * se69)))));
bool s1022 = (sc5b.x == 15.0);
if (s1022)
{
bool s1024 = (sc5b.w == 0.0);
if ((!s1024))
{
(s1024 = (sc5b.w == 15.0));
}
bool s1023 = s1024;
if ((!s1023))
{
(s1023 = (sc5b.w == 16.0));
}
(s1022 = s1023);
}
bool s1021 = s1022;
if (s1021)
{
(s1021 = (_uposition.z < 0.0));
}
bool s1020 = s1021;
if (s1020)
{
(s1020 = (sdf5 < 1.00999999));
}
bool s101f = s1020;
if (s101f)
{
(s101f = (f_cella_int(215).y >= 0.0));
}
if (s101f)
{
float4 se6f = f_cella_int(212);
float4 se70 = f_cella_int(213);
float se71 = min(se6f.w, se70.w);
float se72 = length(f_cella_int(1).xyz);
float se73 = se6f.y;
float se74 = _uposition.z;
float se75 = (1.0 - smoothstep(0.850000024, 0.889999986, se73));
float se76 = smoothstep(0.430000007, 0.99000001, (se71 + (0.319999993 * se75)));
float se77 = ((1.0 - smoothstep(-0.123000003, 0.0, se74)) * (1.0 - smoothstep((se73 - 0.0759999976), (se73 + 0.109999999), sdf5)));
float se78 = (((se72 * se76) * se77) * (0.00700000022 - (0.00200000009 * se75)));
(sdea.y -= se78);
}
(sdee *= 0.400000006);
(sdf0 *= 0.519999981);
(sdf1 = 0.579999983);
(sdef = 0.00200000009);
}
}
else
{
if ((sded < 3.5))
{
if ((sdf5 > 0.460000008))
{
bool s1026 = se2a;
if (s1026)
{
(s1026 = (sdf5 > 0.569999993));
}
bool s1025 = s1026;
if (s1025)
{
(s1025 = (_uposition.z > -0.0599999987));
}
if (s1025)
{
int s1027 = {0};
if ((_uposition.x < 0.0))
{
(s1027 = 213);
}
else
{
(s1027 = 212);
}
float se79 = smoothstep(0.180000007, 1.35000002, f_cella_int(s1027).w);
float se7a = ((se79 * smoothstep(0.569999993, 0.850000024, sdf5)) * smoothstep(-0.0599999987, 0.104999997, _uposition.z));
float3 se7b = _uposition;
(se7b.xz *= 0.939999998);
(sdea = lerp(sdea, f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), se7b), (0.540000021 * se7a)));
}
return;
}
(sdee = (1.0 - smoothstep(0.100000001, 0.360000014, sdf5)));
(sdee *= sdee);
int s1028 = {0};
if ((_uposition.x < 0.0))
{
(s1028 = 219);
}
else
{
(s1028 = 218);
}
(sdf3 = f_cella_int(s1028));
if (se2a)
{
(sdee = ((0.519999981 * smoothstep(0.142000005, 0.224000007, sdf5)) * (1.0 - smoothstep(0.245000005, 0.460000008, sdf5))));
(sdef = 0.00200000009);
(sdf1 = 0.569999993);
}
}
else
{
bool s1029 = (sded > 4.5);
if (s1029)
{
(s1029 = (sded < 5.5));
}
if (s1029)
{
bool s102a = (sdf5 > 0.959999979);
if ((!s102a))
{
(s102a = (sdf4 > 0.5));
}
if (s102a)
{
return;
}
(sdee = smoothstep(0.959999979, 0.460000008, sdf5));
(sdee *= (sdee * 2.29999995));
(sdf3 = f_cella_int(216));
(sdf0 = (sdf3.w * 0.699999988));
(sdef = 0.0299999993);
(sdf1 = 1.79999995);
}
else
{
bool s102d = (sded > 6.5);
if (s102d)
{
(s102d = (sded < 7.5));
}
bool s102c = s102d;
if (s102c)
{
(s102c = (sc5b.x > 44.5));
}
bool s102b = s102c;
if (s102b)
{
(s102b = (sc5b.x < 49.5));
}
if (s102b)
{
float se7c = f_cella_int(221).x;
float se7d = clamp(((_uuvp.x - 0.200000003) / 0.519999981), 0.0, 1.0);
float se7e = clamp(((_uuvp.y - 0.0359999985) / 0.209999993), 0.0, 1.0);
(sdf3 = f_cella_int(217));
(sdee = lerp(smoothstep(-0.0299999993, -0.170000002, _uposition.z), ((((0.159999996 + (0.600000024 * smoothstep(0.340000004, 0.0, se7e))) + (0.419999987 * smoothstep(0.219999999, 0.550000012, se7e))) * smoothstep(1.0, 0.720000029, se7e)) * sin((3.14159012 * se7d))), se7c));
if ((se7c > 0.5))
{
(sdf0 = (sdf3.w * smoothstep(1.0, 0.600000024, se7e)));
}
(sdf1 = lerp(0.349999994, 1.04999995, se7c));
(sdef = lerp(0.00800000038, 0.00350000011, se7c));
(sdf2 = (se7c > 0.5));
}
else
{
return;
}
}
}
}
float s102e = {0};
bool s1032 = (sded > 6.5);
if (s1032)
{
(s1032 = (sded < 7.5));
}
bool s1031 = s1032;
if (s1031)
{
(s1031 = (sc5b.x > 44.5));
}
bool s1030 = s1031;
if (s1030)
{
(s1030 = (sc5b.x < 49.5));
}
bool s102f = s1030;
if (s102f)
{
(s102f = (mod_emu(floor((sc5b.x + 0.5)), 5.0) > 0.5));
}
if (s102f)
{
(s102e = -1.0);
}
else
{
(s102e = 1.0);
}
float se7f = s102e;
if ((sdee < 0.00200000009))
{
return;
}
float3 se80 = (normalize(sde9) * se7f);
float3 se81 = (f_nostro(_uvento) + f_cella_int(207).xyz);
float3 s1033 = {0, 0, 0};
if (sdf2)
{
(s1033 = f_osso_int_int(13, int_ctor((sc5b.y + 0.5)), float3(0.0, 1.60000002, 0.0)));
}
else
{
(s1033 = f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), float3(0.0, 0.899999976, 0.0)));
}
float3 se82 = (sdea - s1033);
float se83 = min(length(se81), 16.0);
float s1034 = {0};
bool s1035 = (sded > 2.5);
if (s1035)
{
(s1035 = (sded < 3.5));
}
if (s1035)
{
(s1034 = atan_emu((sdf4 - 0.109999999), _uposition.z));
}
else
{
(s1034 = atan_emu(_uposition.x, _uposition.z));
}
float se84 = s1034;
float3 se85 = ((((sdf3.xyz * sdee) * float3(1.0, 0.5, 1.0)) + ((sdf0 * min(sdee, 1.0)) * vec3_ctor(se82.z, 0.0, (-se82.x)))) + ((se81 * sdee) * 0.000699999975));
float se86 = ((sdee * sdf1) * min(0.00949999969, (0.00039999999 + (se83 * 0.000850000011))));
float se87 = (((se84 * 4.0) + (_uora * (3.0 + (se83 * 0.75)))) + (sc5b.y * 1.70000005));
float se88 = (((se84 * 7.0) - (_uora * (4.5 + (se83 * 1.10000002)))) + sc5b.y);
float se89 = (se86 * (sin(se87) + (0.550000012 * sin(se88))));
float se8a = (se86 * ((4.0 * cos(se87)) + (3.8499999 * cos(se88))));
if ((se1d || se2a))
{
float s1036 = {0};
if (se2a)
{
(s1036 = (sign(_uposition.x) * 0.109999999));
}
else
{
(s1036 = 0.0);
}
float3 se8b = vec3_ctor((_uposition.x - s1036), 0.0, _uposition.z);
float3 se8c = normalize((vec3_ctor(dot(sde6.xyz, se8b), dot(sde7.xyz, se8b), dot(sde8.xyz, se8b)) + 1.00000001e-07));
float s1037 = {0};
if (se2a)
{
(s1037 = 0.00899999961);
}
else
{
(s1037 = 0.0140000004);
}
(se85 *= min(1.0, (s1037 / max(length(se85), 9.99999975e-06))));
(sdea += (se85 + (se8c * max(se89, ((-sdef) - dot(se85, se8c))))));
float3 se8d = vec3_ctor(cos(se84), 0.0, (-sin(se84)));
float s1038 = {0};
if (se2a)
{
(s1038 = 0.0900000036);
}
else
{
(s1038 = 0.180000007);
}
(sde9 = normalize((se80 - ((vec3_ctor(dot(sde6.xyz, se8d), dot(sde7.xyz, se8d), dot(sde8.xyz, se8d)) * se8a) / s1038))));
return;
}
float se8e = dot(se85, se80);
(sdea += ((se85 - (se80 * se8e)) + (se80 * max((se8e + se89), (-sdef)))));
float3 se8f = vec3_ctor(cos(se84), 0.0, (-sin(se84)));
float s1039 = {0};
bool s103a = (sded > 2.5);
if (s103a)
{
(s103a = (sded < 3.5));
}
if (s103a)
{
(s1039 = 0.0900000036);
}
else
{
(s1039 = 0.180000007);
}
(sde9 = (se7f * normalize((se80 - ((vec3_ctor(dot(sde6.xyz, se8f), dot(sde7.xyz, se8f), dot(sde8.xyz, se8f)) * se8a) / s1039)))));
}
float3 f_girAnca_int(in int se91, in float3 se92, in float3 se93, in float3 se94, in float se95, inout float3 se96)
{
int se97 = int_ctor((sc5b.y + 0.5));
float3 se98 = f_osso_int_int(0, se97, float3(0.0, 0.0, 0.0));
float3 se99 = f_osso_int_int(se91, se97, float3(0.0, 0.0, 0.0));
float3x3 se9a = mat3_ctor((f_osso_int_int(0, se97, float3(1.0, 0.0, 0.0)) - se98), (f_osso_int_int(0, se97, float3(0.0, 1.0, 0.0)) - se98), (f_osso_int_int(0, se97, float3(0.0, 0.0, 1.0)) - se98));
float3x3 se9b = mat3_ctor((f_osso_int_int(se91, se97, float3(1.0, 0.0, 0.0)) - se99), (f_osso_int_int(se91, se97, float3(0.0, 1.0, 0.0)) - se99), (f_osso_int_int(se91, se97, float3(0.0, 0.0, 1.0)) - se99));
float3x3 se9c = (transpose(mul(transpose(transpose(se9a)), transpose(se9b))) / max((length(se9a[1]) * length(se9b[1])), 9.99999997e-07));
float4 se9d = vec4_ctor((se9c[1][2] - se9c[2][1]), (se9c[2][0] - se9c[0][2]), (se9c[0][1] - se9c[1][0]), 0.0);
(se9d.w = (0.5 * sqrt(max((((1.0 + se9c[0][0]) + se9c[1][1]) + se9c[2][2]), 9.99999975e-05))));
(se9d.xyz /= (4.0 * se9d.w));
float se9e = max(length(se9d.xyz), 9.99999975e-06);
float se9f = (2.0 * atan_emu(se9e, se9d.w));
float3 sea0 = (se9d.xyz / se9e);
float3 sea1 = (se93 - se92);
float sea4 = clamp(((0.855000019 - se93.y) / 0.254999995), 0.0, 1.0);
float sea5 = (((se9f * sea4) * sea4) * (3.0 - (2.0 * sea4)));
float sea6 = (((((-se9f) * 6.0) * sea4) * (1.0 - sea4)) / 0.254999995);
float sea7 = abs(se93.x);
float sea8 = (((((1.0 - step(9.99999975e-05, se95)) * smoothstep(0.200000003, 1.60000002, se9f)) * smoothstep(0.219999999, 0.550000012, sea4)) * smoothstep(1.0, 0.600000024, sea4)) * smoothstep(0.0199999996, -0.0949999988, se93.z));
float s103b = {0};
if ((sea7 < 0.0799999982))
{
(s103b = 0.300000012);
}
else
{
(s103b = 0.135000005);
}
float sea9 = ((sea7 - 0.0799999982) / s103b);
float seaa = sqrt(max((1.0 - (sea9 * sea9)), 0.25));
float seab = (0.00300000003 * exp((((-sea7) * sea7) / 0.00039999999)));
float3 seac = (sea0 * dot(sea0, sea1));
float3 sead = (sea1 - seac);
float seae = max(length(sead), 0.0500000007);
float seaf = ((length(vec2_ctor((se93.y - se92.y), 0.100000001)) * seaa) - seab);
float s103c = {0};
if ((se95 > 0.0))
{
(s103c = (1.0 + (se95 / seae)));
}
else
{
(s103c = (1.0 - (0.129999995 * smoothstep(0.200000003, 1.29999995, sea5))));
}
(sea1 = (seac + (sead * (s103c * lerp(1.0, (seaf / seae), sea8)))));
(sea1.x -= (((sign(se93.x) * 0.129999995) * (sea7 - 0.0799999982)) * sea8));
float3 seb0 = cross(sea0, sea1);
float3 seb1 = (seb0 * sea6);
float seb2 = cos(sea5);
float seb3 = sin(sea5);
float s103d = {0};
if ((sea7 < 0.0799999982))
{
(s103d = 0.300000012);
}
else
{
(s103d = 0.135000005);
}
(se94 = normalize(lerp(se94, normalize(vec3_ctor((sign(se93.x) * ((((sea9 / seaa) * seae) / s103d) - ((seab * sea7) / 0.000199999995))), 0.0, -1.0)), (0.850000024 * sea8))));
(se94 -= vec3_ctor(0.0, (dot(seb1, se94) / max((1.0 + seb1.y), 0.25)), 0.0));
(se96 = normalize(mul(transpose(se9a), (((se94 * seb2) + (cross(sea0, se94) * seb3)) + ((sea0 * dot(sea0, se94)) * (1.0 - seb2))))));
return f_osso_int_int(0, se97, (((se92 + (sea1 * seb2)) + (seb0 * seb3)) + ((sea0 * dot(sea0, sea1)) * (1.0 - seb2))));
}
float3 f_curvaAnca(in float3 seb5, in float3 seb6, in float seb7, inout float3 seb8)
{
float3 seb9 = {0, 0, 0};
float3 seba = {0, 0, 0};
float3 sebb = {0, 0, 0};
float3 sebc = {0, 0, 0};
float sebd = smoothstep(-0.0500000007, 0.0500000007, seb5.x);
if ((sebd > 0.00100000005))
{
(sebb = f_girAnca_int(2, float3(0.0904999971, 0.894999981, 0.0), seb5, seb6, seb7, seb9));
}
if ((sebd < 0.999000013))
{
(sebc = f_girAnca_int(6, float3(-0.0904999971, 0.894999981, 0.0), seb5, seb6, seb7, seba));
}
if ((sebd <= 0.00100000005))
{
(seb8 = seba);
return sebc;
}
if ((sebd >= 0.999000013))
{
(seb8 = seb9);
return sebb;
}
(seb8 = normalize(lerp(seba, seb9, sebd)));
return lerp(sebc, sebb, sebd);
}
void f_accoscia_float4_float4_float4(in float4 sebf, in float4 sec0, in float4 sec1, inout float3 sec2, inout float3 sec3)
{
bool s103e = (sc5b.w > 63.5);
if ((!s103e))
{
(s103e = (dot(sebf, sebf) < 9.99999972e-10));
}
if (s103e)
{
return;
}
float sec4 = floor((sc5b.z + 0.5));
float s103f = {0};
if ((sec4 > 254.5))
{
(s103f = 9.0);
}
else
{
(s103f = f_capoBase(mod_emu(sec4, 16.0)));
}
float sec5 = s103f;
bool s1040 = (sec5 == 13.0);
if (s1040)
{
bool s1042 = (sc5b.x >= 15.0);
if (s1042)
{
(s1042 = (sc5b.x < 20.0));
}
bool s1041 = s1042;
if ((!s1041))
{
(s1041 = (sc5b.x >= 64.0));
}
(s1040 = s1041);
}
if (s1040)
{
(sec5 = 0.0);
}
bool s1043 = (sec5 < 2.5);
if (s1043)
{
bool s1045 = (sc5b.x >= 15.0);
if (s1045)
{
(s1045 = (sc5b.x < 20.0));
}
bool s1044 = s1045;
if ((!s1044))
{
(s1044 = (sc5b.x >= 64.0));
}
(s1043 = s1044);
}
bool sec6 = s1043;
bool s1047 = (sec5 == 3.0);
if (s1047)
{
(s1047 = (sc5b.x >= 25.0));
}
bool s1046 = s1047;
if (s1046)
{
(s1046 = (sc5b.x < 30.0));
}
bool sec7 = s1046;
bool s1048 = (!sec6);
if (s1048)
{
(s1048 = (!sec7));
}
if (s1048)
{
return;
}
float3 sec8 = _uposition;
float3 sec9 = {0.0, 0.0, 0.0};
float3 seca = {0.0, 0.0, 0.0};
float s1049 = {0};
if ((sec8.x < 0.0))
{
(s1049 = 1.0);
}
else
{
(s1049 = 0.0);
}
float secb = s1049;
if (sec6)
{
bool s104a = (sec8.y > 1.01999998);
if ((!s104a))
{
(s104a = (abs(sec8.x) > 0.300000012));
}
if (s104a)
{
return;
}
float secc = f_cella_int(212).w;
float secd = f_cella_int(213).w;
float secf = smoothstep(1.0, 1.54999995, (0.5 * (secc + secd)));
float sed0 = smoothstep(0.930000007, 0.790000021, sec8.y);
(sec9.y = (((secf * sed0) * 0.064000003) * smoothstep(-0.0299999993, 0.0599999987, sec8.z)));
float sed1 = max(lerp(secd, secc, smoothstep(-0.100000001, 0.100000001, sec8.x)), (0.800000012 * min(secc, secd)));
(sed1 = lerp(sed1, max(secc, secd), (0.850000024 * smoothstep(1.95000005, 2.4000001, max(secc, secd)))));
float sed2 = (smoothstep(0.449999988, 1.14999998, max(secc, secd)) * smoothstep(1.08000004, 0.899999976, sec8.y));
if ((sed2 > 0.00100000005))
{
float sed3 = smoothstep(-0.00999999978, 0.150000006, sec8.z);
float sed4 = (0.915000021 + ((0.0949999988 - (0.129999995 * cos(sed1))) / max(sin(min(sed1, 2.20000005)), 0.620000005)));
float sed5 = (0.165000007 + (0.0599999987 * smoothstep(1.95000005, 2.5, sed1)));
float sed6 = (((sed5 * tanh_emu((max((sed4 - 0.800000012), 0.0) / sed5))) * sed3) * smoothstep(0.449999988, 1.14999998, sed1));
float sed7 = clamp(((sec8.y - 0.800000012) / 0.319999993), 0.0, 1.0);
float sed8 = (((1.0 - sed7) * (1.0 - sed7)) * (1.0 + sed7));
float sed9 = (0.0500000007 - ((0.0240000002 * smoothstep(0.100000001, 0.170000002, abs(sec8.x))) * smoothstep(-0.0900000036, -0.0299999993, sec8.z)));
float s104b = {0};
if ((sec8.y < 0.850000024))
{
(s104b = (0.850000024 - (sed9 * tanh_emu(((0.850000024 - sec8.y) / sed9)))));
}
else
{
(s104b = sec8.y);
}
float seda = lerp(sec8.y, s104b, smoothstep(0.75, 1.45000005, max(secc, secd)));
float3 sedb = sec8;
(sedb.y = lerp(seda, sec8.y, smoothstep(0.0399999991, 0.119999997, sec8.z)));
(sedb.x *= (1.0 + ((0.0500000007 * sed0) * sed3)));
(sedb.y += (sed6 * sed8));
(sedb.z -= ((sed6 * 0.100000001) * sed8));
(sedb.y += (((0.075000003 * smoothstep(2.45000005, 2.8499999, max(secc, secd))) * smoothstep(-0.0199999996, 0.0500000007, sec8.z)) * smoothstep(0.930000007, 0.800000012, sec8.y)));
float s104c = {0};
if ((sec8.x > 0.0))
{
(s104c = (secd - secc));
}
else
{
(s104c = (secc - secd));
}
float sedc = ((max(smoothstep(0.400000006, 1.10000002, s104c), (0.699999988 * smoothstep(0.800000012, 1.39999998, (0.5 * (secc + secd))))) * smoothstep(1.05999994, 0.860000014, sec8.y)) * smoothstep(0.0500000007, 0.129999995, abs(sec8.x)));
float sedd = ((((sign(sec8.x) * max((abs(sec8.x) - 0.100000001), 0.0)) * 0.5) * sedc) * smoothstep(-0.119999997, -0.0399999991, sec8.z));
(sedb.x -= sedd);
(sedb.y += ((0.0450000018 * sedc) * smoothstep(0.930000007, 0.800000012, sec8.y)));
float3 sede = f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), sedb);
float3 sedf = f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), float3(0.0, 0.0, 0.0));
float3 see0 = (f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), normalize(_unormal.xyz)) - sedf);
float3 see1 = (f_cella_int(216).xyz * 0.400000006);
if ((sed3 < 0.999000013))
{
float3 see2 = {0, 0, 0};
float3 see3 = f_curvaAnca(vec3_ctor((sec8.x - sedd), (seda + (((0.0450000018 * sedc) * smoothstep(0.930000007, 0.800000012, sec8.y)) * smoothstep(-0.100000001, -0.00999999978, sec8.z))), sec8.z), normalize(_unormal.xyz), (((0.00700000022 * secf) * sed0) + 0.000199999995), see2);
(sede = lerp(see3, sede, sed3));
(see0 = lerp(see2, normalize(see0), sed3));
}
(sec3 = lerp(sec3, (sede + ((see1 * min(1.0, (0.0120000001 / max(length(see1), 9.99999975e-06)))) * sed8)), sed2));
(sec2 = normalize(lerp(normalize(sec2), see0, sed2)));
return;
}
}
else
{
int s104d = {0};
if ((secb > 0.5))
{
(s104d = 195);
}
else
{
(s104d = 194);
}
float4 see4 = f_cella_int(s104d);
int s104e = {0};
if ((secb > 0.5))
{
(s104e = 213);
}
else
{
(s104e = 212);
}
float see5 = smoothstep(0.349999994, 1.45000005, f_cella_int(s104e).w);
float see6 = smoothstep(0.400000006, 1.45000005, see4.w);
if ((max(see5, see6) < 0.00999999978))
{
return;
}
float s104f = {0};
if ((sec8.x < 0.0))
{
(s104f = -0.108999997);
}
else
{
(s104f = 0.108999997);
}
float3 see7 = normalize((vec3_ctor((sec8.x - s104f), 0.0, (sec8.z - 0.00600000005)) + 9.99999997e-07));
float see8 = (sec8.y - see4.y);
float see9 = smoothstep(-0.150000006, 0.649999976, see7.z);
float seea = smoothstep(0.150000006, -0.649999976, see7.z);
float seeb = (see8 / 0.0599999987);
float seec = ((see8 + 0.115000002) / 0.0549999997);
float seed = exp(((-seeb) * seeb));
float seee = exp(((-seec) * seec));
(sec9.z -= ((see6 * see9) * ((0.0170000009 * seed) - (0.00999999978 * seee))));
(seca.y -= ((see6 * see9) * (((((-0.0170000009 * seed) * seeb) * 2.0) / 0.0599999987) + ((((0.00999999978 * seee) * seec) * 2.0) / 0.0549999997))));
(sec9.x -= (((see6 * see7.x) * 0.0130000003) * seed));
(sec9.z += (((see6 * (1.0 - (see7.z * see7.z))) * 0.0299999993) * exp((((-see8) * see8) / 0.00700000022))));
float seef = ((sec8.y - 0.372000009) / 0.0520000011);
(sec9.z += (((see6 * seea) * 0.0130000003) * exp(((-seef) * seef))));
float sef0 = abs(sec8.x);
float sef1 = ((sec8.y - 0.774999976) / 0.0949999988);
float sef2 = exp(((-sef1) * sef1));
float sef3 = smoothstep(0.0, -0.0599999987, sec8.z);
float sef4 = ((sef0 - 0.0900000036) / 0.0520000011);
float sef5 = exp(((-sef4) * sef4));
float sef6 = exp((((-sef0) * sef0) / 0.00109999999));
(sec9.z += (((see5 * sef3) * sef2) * ((0.00400000019 * sef6) - (0.00600000005 * sef5))));
(seca.x += ((((see5 * sef3) * sef2) * sign(sec8.x)) * (((((0.00400000019 * sef6) * 2.0) * sef0) / 0.00109999999) - ((((0.00499999989 * sef5) * 2.0) * sef4) / 0.0520000011))));
(sec9.z += ((see5 * smoothstep(0.0399999991, -0.0399999991, sec8.z)) * ((0.0219999999 * smoothstep(0.855000019, 0.899999976, sec8.y)) + (0.0260000005 * smoothstep(0.785000026, 0.855000019, sec8.y)))));
}
(sec3 += vec3_ctor(dot(sebf.xyz, sec9), dot(sec0.xyz, sec9), dot(sec1.xyz, sec9)));
bool s1050 = sec7;
if (s1050)
{
(s1050 = (sec8.y > 0.839999974));
}
if (s1050)
{
float sef7 = (smoothstep(0.75, 1.25, max(f_cella_int(212).w, f_cella_int(213).w)) * smoothstep(0.860000014, 0.930000007, sec8.y));
if ((sef7 > 0.00100000005))
{
float3 sef8 = sec8;
(sef8.xz *= (0.839999974 - (0.219999999 * smoothstep(0.899999976, 1.0, sec8.y))));
(sef8.y -= (0.850000024 * max((sec8.y - 0.910000026), 0.0)));
(sef8.z -= (0.0350000001 * smoothstep(0.899999976, 0.980000019, sec8.y)));
(sec3 = lerp(sec3, f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), sef8), sef7));
}
}
bool s1051 = sec7;
if (s1051)
{
(s1051 = (sec8.y > 0.460000008));
}
if (s1051)
{
int s1052 = {0};
if ((secb > 0.5))
{
(s1052 = 213);
}
else
{
(s1052 = 212);
}
float s107f = ((abs(sec8.x) - 0.0250000004) / 0.0350000001);
float sef9 = ((((smoothstep(1.95000005, 2.3499999, f_cella_int(s1052).w) * exp((-(s107f * s107f)))) * smoothstep(-0.00999999978, 0.0599999987, sec8.z)) * smoothstep(0.460000008, 0.600000024, sec8.y)) * smoothstep(0.730000019, 0.649999976, sec8.y));
float3 sefa = (vec3_ctor((sign(sec8.x) * 0.0199999996), 0.0, -0.0340000018) * sef9);
(sec3 += vec3_ctor(dot(sebf.xyz, sefa), dot(sec0.xyz, sefa), dot(sec1.xyz, sefa)));
}
bool s1053 = sec7;
if (s1053)
{
(s1053 = (sec8.y > 0.620000005));
}
if (s1053)
{
float sefb = (smoothstep(1.95000005, 2.45000005, max(f_cella_int(212).w, f_cella_int(213).w)) * lerp(smoothstep(0.75999999, 0.899999976, sec8.y), smoothstep(0.660000026, 0.800000012, sec8.y), smoothstep(0.075000003, -0.0199999996, sec8.z)));
if ((sefb > 0.00100000005))
{
float3 sefc = sec8;
(sefc.xz *= (1.0 - (0.219999999 * smoothstep(0.800000012, 0.899999976, sec8.y))));
(sefc.z -= (0.0120000001 * smoothstep(0.949999988, 0.800000012, sec8.y)));
(sec3 = lerp(sec3, f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), sefc), sefb));
}
float sefd = (((smoothstep(1.95000005, 2.45000005, max(f_cella_int(212).w, f_cella_int(213).w)) * smoothstep(-0.0599999987, 0.0799999982, sec8.z)) * smoothstep(0.239999995, 0.0500000007, abs(sec8.x))) * smoothstep(0.660000026, 0.839999974, sec8.y));
if ((sefd > 0.00100000005))
{
(sec3 = lerp(sec3, f_osso_int_int(0, int_ctor((sc5b.y + 0.5)), vec3_ctor((sec8.x * 0.949999988), (sec8.y + 0.0299999993), (sec8.z * 0.550000012))), (0.699999988 * sefd)));
}
}
if (((abs(seca.y) + abs(seca.x)) > 9.99999975e-05))
{
(sec2 = normalize(((normalize(sec2) - ((normalize(vec3_ctor(sebf.y, sec0.y, sec1.y)) * seca.y) * 0.800000012)) - ((normalize(vec3_ctor(sebf.x, sec0.x, sec1.x)) * seca.x) * 0.800000012))));
}
bool s1054 = sec7;
if (s1054)
{
(s1054 = (sec8.y > 0.460000008));
}
if (s1054)
{
float sefe = max(f_cella_int(212).w, f_cella_int(213).w);
float seff = ((smoothstep(0.300000012, 0.850000024, sefe) * smoothstep(0.460000008, 0.579999983, sec8.y)) * smoothstep(0.0549999997, -0.0149999997, sec8.z));
if ((seff > 0.00100000005))
{
float3 sf00 = {0, 0, 0};
float3 sf01 = f_curvaAnca((sec8 + sec9), normalize((normalize(_unormal.xyz) - (vec3_ctor(seca.x, seca.y, 0.0) * 0.800000012))), 0.0, sf00);
(sec3 = lerp(sec3, sf01, seff));
(sec2 = normalize(lerp(normalize(sec2), sf00, seff)));
}
}
}
void f_posa_float4_float4_float4(inout float4 sf03, inout float4 sf04, inout float4 sf05)
{
(sf03 = (sf04 = (sf05 = float4(0.0, 0.0, 0.0, 0.0))));
int sf06 = int_ctor((sc5b.y + 0.5));
{ for(int sf07 = {0}; (sf07 < 4); (sf07++))
{
if ((dyn_index_vec4_float4_int(_upesi4, int_ctor(clamp(float_ctor_int(sf07), 0.0, 3.0))) > 0.00300000003))
{
f_riga3_int_int_float4_float4_float4((int_ctor((dyn_index_vec4_float4_int(sc5e, int_ctor(clamp(float_ctor_int(sf07), 0.0, 3.0))) + 0.5)) * 3), sf06, dyn_index_vec4_float4_int(_upesi4, int_ctor(clamp(float_ctor_int(sf07), 0.0, 3.0))), sf03, sf04, sf05);
}
}
}
f_battito_float4_float4_float4(sf03, sf04, sf05);
float4 sf08 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(215, sf06), 0);
float sf09 = floor(((sc5b.w / 32.0) + 0.00999999978));
(_uvDis = 2.0);
if ((sf08.w > 0.5))
{
if ((abs((sf09 - sf08.x)) < 0.5))
{
float s1055 = {0};
if ((sf08.z >= 0.99000001))
{
(s1055 = 2.0);
}
else
{
(s1055 = sf08.z);
}
(_uvDis = s1055);
}
else
{
bool s1056 = (abs((sf09 - sf08.y)) < 0.5);
if (s1056)
{
(s1056 = (sf08.z < 0.99000001));
}
if (s1056)
{
(_uvDis = (-max(sf08.z, 0.0199999996)));
}
else
{
(sf03 = (sf04 = (sf05 = float4(0.0, 0.0, 0.0, 0.0))));
}
}
}
{
bool s1057 = (sc5b.x > 63.5);
if ((!s1057))
{
bool s1058 = (sc5b.x > 44.5);
if (s1058)
{
(s1058 = (sc5b.x < 49.5));
}
(s1057 = s1058);
}
if (s1057)
{
float4 sf0a = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(221, sf06), 0);
bool s1059 = {0};
if ((sc5b.x > 63.5))
{
(s1059 = (sf0a.y < 0.00499999989));
}
else
{
bool s105a = (sf0a.w > 0.5);
if (s105a)
{
(s105a = (sf0a.y < 0.519999981));
}
(s1059 = s105a);
}
if (s1059)
{
(sf03 = (sf04 = (sf05 = float4(0.0, 0.0, 0.0, 0.0))));
}
}
}
float3 sf0b = f_osso_int_int(0, sf06, float3(0.0, 0.949999988, 0.0));
float3 sf0c = f_osso_int_int(13, sf06, float3(0.0, 1.70000005, 0.0199999996));
float3 sf0d = (sf0c - sf0b);
float3 sf0e = (f_nostro((_ucameraPosition - _umodelMatrix[3].xyz)) - sf0b);
(_uvVia = distance(sf0e, (sf0d * clamp((dot(sf0e, sf0d) / dot(sf0d, sf0d)), 0.0, 1.0))));
}
float f_coperto(in float3 sf14, in float sf15)
{
float sf16 = abs(sf14.x);
float sf17 = (((sf16 - 0.209999993) * 0.694999993) - ((sf14.y - 1.42799997) * 0.703000009));
float sf18 = (((sf16 - 0.209999993) * 0.703000009) + ((sf14.y - 1.42799997) * 0.694999993));
bool s105b = (sf17 > 0.0149999997);
if (s105b)
{
(s105b = (sf18 > -0.115000002));
}
bool sf19 = s105b;
bool s105c = sf19;
if (s105c)
{
(s105c = (sf14.x < 0.0));
}
if (s105c)
{
return (sf17 - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, sf15))));
}
if (sf19)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, sf15)) - sf17) - 0.0199999996);
}
float sf1a = atan_emu(sf14.x, (-sf14.z));
float sf1b = max(0.100000001, length(sf14.xz));
float sf1c = smoothstep(0.860000014, 1.0, sf15);
float sf1d = ((sf14.y - 0.800000012) / 0.720000029);
float sf1e = lerp(0.620000005, 0.0, smoothstep((sf1d - 0.100000001), (sf1d + 0.219999999), (sf1c * 1.25)));
float sf1f = (3.14159989 - sf1e);
if ((sf1a < 0.0))
{
return ((sf1a + lerp(1.35000002, sf1f, smoothstep(0.200000003, 0.419999987, sf15))) * sf1b);
}
return ((lerp(-0.400000006, sf1f, smoothstep(0.300000012, 0.839999974, sf15)) - sf1a) * sf1b);
}
float4 f_alzata_int(in int sf22)
{
int2 sf23 = gl_texture2DSize(_utinteT, 0);
(sf22 *= 2);
int sf24 = (sf23.y - (((22572 + sf23.x) - 1) / sf23.x));
float4 sf25 = floor(((gl_texture2DFetch(_utinteT, ivec2_ctor_int_int((sf22 % sf23.x), (sf24 + (sf22 / sf23.x))), 0) * 255.0) + 0.5));
float4 sf26 = floor(((gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(((sf22 + 1) % sf23.x), (sf24 + ((sf22 + 1) / sf23.x))), 0) * 255.0) + 0.5));
float4 sf27 = vec4_ctor((sf25.xz + (sf25.yw * 256.0)), (sf26.xz + (sf26.yw * 256.0)));
float s105d = {0};
if ((sf27.w > 65534.5))
{
(s105d = 9.0);
}
else
{
(s105d = (sf27.w * 9.99999975e-06));
}
return vec4_ctor((((sf27.xyz - 32768.0) * 9.99999975e-06) + float3(0.0, 1.60000002, -0.100000001)), s105d);
}
float f_esce(in float3 sf29, in float sf2a)
{
float3 sf2b = (sf29 - float3(0.0, 1.65999997, -0.00999999978));
float sf2c = (length(sf2b) + 9.99999975e-06);
float sf2d = (sf2a / 0.0799999982);
int sf2e = int_ctor(((clamp((sf2d / 0.219999999), 0.0, 1.0) + smoothstep(0.400000006, 0.600000024, sf2d)) + 0.5));
int2 sf2f = ivec2_ctor_int_int(int_ctor(clamp((((atan_emu(sf2b.x, sf2b.z) / 6.28318024) + 0.5) * 40.0), 0.0, 39.0)), (int_ctor(clamp(((acos(clamp((sf2b.y / sf2c), -1.0, 1.0)) / 3.14159012) * 28.0), 0.0, 27.0)) + (sf2e * 28)));
return ((sf2c - f_alzata_int(((sf2f.y * 40) + sf2f.x)).w) + 0.00800000038);
}
float3 f_alzato_int2_int(in int2 sf31, in int sf32, in float sf33)
{
(sf31 = clamp(sf31, int2(0, 0), int2(56, 32)));
int sf34 = int_ctor(sf33);
int sf35 = ((((((sf32 * 3) + sf34) * 33) + sf31.y) * 57) + sf31.x);
float3 sf36 = f_alzata_int(sf35).xyz;
float sf37 = (sf33 - float_ctor_int(sf34));
float3 s105e = {0, 0, 0};
if ((sf37 < 0.00999999978))
{
(s105e = sf36);
}
else
{
(s105e = lerp(sf36, f_alzata_int((sf35 + 1881)).xyz, sf37));
}
return s105e;
}
float3 f_dove(in float sf39, in float sf3a, in float3 sf3b, in float sf3c, in float3 sf3d)
{
float sf3e = clamp(((sf3c * 1.41999996) - (0.419999987 * sf3a)), 0.0, 1.0);
(sf3e = ((sf3e * sf3e) * (3.0 - (2.0 * sf3e))));
float2 sf3f = (sf3b.yz - float2(1.53999996, 0.0160000008));
float2 sf40 = (sf3d.yz - float2(1.53999996, 0.0160000008));
float sf41 = atan_emu(sf3f.x, sf3f.y);
float sf42 = atan_emu(sf40.x, sf40.y);
if ((sf41 < 0.5))
{
(sf41 += 6.28318024);
}
if ((sf42 < -0.600000024))
{
(sf42 += 6.28318024);
}
float sf43 = length(sf3f);
float sf44 = length(sf40);
float sf45 = (lerp((smoothstep(0.0, 0.0350000001, sf39) * smoothstep(1.0, 0.964999974, sf39)), 1.0, smoothstep(0.100000001, 0.600000024, sf3c)) * smoothstep(1.0, 0.920000017, sf3a));
float sf46 = lerp(sf41, sf42, sf3e);
float sf47 = (lerp(sf43, sf44, sf3e) + ((0.0299999993 * sin((3.14159012 * sf3e))) * (1.0 - sf3a)));
float3 sf48 = vec3_ctor(lerp(sf3b.x, sf3d.x, sf3e), (1.53999996 + (sf47 * sin(sf46))), (0.0160000008 + (sf47 * cos(sf46))));
return lerp(sf3b, lerp(lerp(sf3b, sf3d, sf3e), sf48, smoothstep(0.0199999996, 0.159999996, min(sf39, (1.0 - sf39)))), sf45);
}
void f_copre_float4_float4_float4_float4(inout float4 sf4a, inout float3 sf4b, inout float4 sf4c, inout float4 sf4d, inout float4 sf4e)
{
int sf4f = int_ctor((sc5b.y + 0.5));
float4 sf50 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(221, sf4f), 0);
float s105f = {0};
if ((sc5b.x > 63.5))
{
(s105f = 1.0);
}
else
{
(s105f = 0.0);
}
(_uvPortato = s105f);
float sf51 = floor((sf50.w + 0.00999999978));
float sf52 = ((sf50.w - sf51) * 0.0799999982);
(_uvCopre = vec4_ctor(sf50.xy, sf52, sf51));
float s1060 = {0};
if ((sf50.x > 0.449999988))
{
(s1060 = f_esce(sf4a.xyz, sf52));
}
else
{
(s1060 = -1.0);
}
(_uvEsce = s1060);
bool s1061 = (sc5b.x > 44.5);
if (s1061)
{
(s1061 = (sc5b.x < 49.5));
}
if (s1061)
{
if ((dot(sf4c, sf4c) < 9.99999972e-10))
{
return;
}
(_uvCopre.z = sf50.x);
if ((sf50.x < 0.00200000009))
{
return;
}
float sf53 = clamp(((_uuvp.x - 0.200000003) / 0.519999981), 0.0, 1.0);
float sf54 = clamp(((_uuvp.y - 0.0359999985) / 0.209999993), 0.0, 1.0);
bool sf55 = (mod_emu(floor((sc5b.x + 0.5)), 5.0) > 0.5);
float3 sf56 = sf4a.xyz;
float4 sf57 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(58, sf4f), 0);
float sf58 = (sf50.w - sf51);
float sf59 = (clamp((sf58 / 0.219999999), 0.0, 1.0) + smoothstep(0.400000006, 0.600000024, sf58));
int s1062 = {0};
if ((mod_emu(sc5b.w, 32.0) == 15.0))
{
(s1062 = 1);
}
else
{
(s1062 = 0);
}
int sf5a = s1062;
int s1063 = {0};
if ((sc5b.w > 31.5))
{
(s1063 = 4);
}
else
{
(s1063 = 1);
}
int sf5b = s1063;
int2 sf5c = ivec2_ctor(((sf53 * 56.0) + 0.5), ((sf54 * 32.0) + 0.5));
float3 sf5d = f_alzato_int2_int(sf5c, sf5a, sf59);
float3 sf5e = f_dove(sf53, sf54, sf56, sf50.x, sf5d);
float3 sf5f = cross((f_alzato_int2_int((sf5c + ivec2_ctor_int_int(sf5b, 0)), sf5a, sf59) - f_alzato_int2_int((sf5c - ivec2_ctor_int_int(sf5b, 0)), sf5a, sf59)), (f_alzato_int2_int((sf5c + ivec2_ctor_int_int(0, sf5b)), sf5a, sf59) - f_alzato_int2_int((sf5c - ivec2_ctor_int_int(0, sf5b)), sf5a, sf59)));
float sf60 = length(sf5f);
float3 sf61 = normalize((sf5d - float3(0.0, 1.65999997, -0.00999999978)));
float3 s1064 = {0, 0, 0};
if ((sf60 > 9.99999994e-09))
{
(s1064 = (sf5f / sf60));
}
else
{
(s1064 = sf61);
}
(sf5f = s1064);
float sf62 = smoothstep(0.25, 0.899999976, sf50.x);
float s1065 = {0};
if (sf55)
{
(s1065 = -1.0);
}
else
{
(s1065 = 1.0);
}
float s1066 = {0};
if ((sf5a == 1))
{
(s1066 = 0.0046000001);
}
else
{
(s1066 = (0.00200000009 + (0.00179999997 * smoothstep(0.0700000003, 0.0, sf54))));
}
(sf5e += ((((sf5f * s1065) * s1066) * smoothstep(0.0, 0.0599999987, min((min(sf53, (1.0 - sf53)) * 2.0), (1.0 - sf54)))) * sf62));
float s1067 = {0};
if (sf55)
{
(s1067 = 0.5);
}
else
{
(s1067 = 1.0);
}
(_uvCopre.z = (sf50.x * s1067));
float sf63 = (1.0 + (0.239999995 * sf57.y));
float sf64 = smoothstep(0.0500000007, 0.699999988, sf50.x);
float3 sf65 = sf5e;
(sf65.x *= (1.0 - (0.0450000018 * sf57.x)));
(sf65.y = (1.65999997 + ((sf65.y - 1.65999997) * (1.0 - (0.0350000001 * sf57.x)))));
(sf65.xz *= sf63);
(sf65.y = ((1.54999995 + ((sf65.y - 1.54999995) * sf63)) - (0.0500000007 * sf57.y)));
(sf4a.xyz = lerp(sf5e, sf65, sf64));
float3 s1068 = {0, 0, 0};
if (sf55)
{
(s1068 = (-sf5f));
}
else
{
(s1068 = sf5f);
}
(sf4b = normalize((lerp(sf4b, s1068, sf62) + 9.99999975e-05)));
(sf64 *= ((smoothstep(1.0, 0.600000024, sf54) * smoothstep(0.0, 0.159999996, sf53)) * smoothstep(1.0, 0.839999974, sf53)));
int sf66 = {39};
(sf4c = lerp(sf4c, gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sf66, sf4f), 0), sf64));
(sf4d = lerp(sf4d, gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sf66 + 1), sf4f), 0), sf64));
(sf4e = lerp(sf4e, gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((sf66 + 2), sf4f), 0), sf64));
}
else
{
bool s1069 = (sc5b.x > 63.5);
if (s1069)
{
(s1069 = (sf50.y < 0.999000013));
}
if (s1069)
{
float sf67 = f_coperto(_uposition, sf50.y);
(sf4a.xyz += ((sf4b * (((0.0120000001 + (0.00999999978 * sin(((_uposition.y * 41.0) + (_uposition.x * 23.0))))) * smoothstep(0.159999996, 0.0, sf67)) + 0.00600000005)) * (1.0 - smoothstep(0.930000007, 1.0, sf50.y))));
}
}
}
void f_imbianca(in float3 sf69, inout float3 sf6a)
{
float sf6b = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(221, int_ctor((sc5b.y + 0.5))), 0).z;
float sf6c = (mod_emu((sc5b.w + 0.100000001), 32.0) - 0.100000001);
(_uvBianca = sf6b);
bool s106c = (sf6b < 0.0199999996);
if ((!s106c))
{
(s106c = (sc5b.w > 63.5));
}
bool s106b = s106c;
if ((!s106b))
{
bool s106d = (sf6c > 6.5);
if (s106d)
{
(s106d = (sf6c < 9.5));
}
(s106b = s106d);
}
bool s106a = s106b;
if ((!s106a))
{
(s106a = (sf6c > 19.5));
}
if (s106a)
{
return;
}
float sf6d = normalize(sf69).y;
float sf6e = (0.5 + ((0.5 * sin(((_uposition.x * 61.0) + sc5b.y))) * sin(((_uposition.z * 53.0) + (_uposition.x * 17.0)))));
(sf6a.y += ((smoothstep(0.419999987, 0.949999988, sf6d) * smoothstep(0.100000001, 0.899999976, sf6b)) * (0.00449999981 + (0.00749999983 * sf6e))));
}
@@ VERTEX ATTRIBUTES @@

@@ VERTEX OUTPUT @@

VS_OUTPUT main(VS_INPUT input){
@@ MAIN PROLOGUE @@
(gl_Position = float4(0.0, 0.0, 0.0, 0.0));
(sc5b = floor(((_uchi * 255.0) + 0.5)));
(sc5e = floor(((_uossa4 * 255.0) + 0.5)));
float4 sf77 = {0, 0, 0, 0};
float4 sf78 = {0, 0, 0, 0};
float4 sf79 = {0, 0, 0, 0};
f_posa_float4_float4_float4(sf77, sf78, sf79);
float3 sf7a = vec3_ctor(dot(sf77.xyz, _unormal.xyz), dot(sf78.xyz, _unormal.xyz), dot(sf79.xyz, _unormal.xyz));
float4 sf7b = vec4_ctor(_uposition, 1.0);
float3 sf7c = _unormal.xyz;
f_mimica(sf7b.xyz, sf7c);
f_copre_float4_float4_float4_float4(sf7b, sf7c, sf77, sf78, sf79);
(sf7a = vec3_ctor(dot(sf77.xyz, sf7c), dot(sf78.xyz, sf7c), dot(sf79.xyz, sf7c)));
float3 sf7d = vec3_ctor(dot(sf77, sf7b), dot(sf78, sf7b), dot(sf79, sf7b));
float sf7e = (mod_emu((sc5b.w + 0.100000001), 32.0) - 0.100000001);
bool s106f = (sf7e > 7.5);
if (s106f)
{
(s106f = (sf7e < 8.5));
}
bool s106e = s106f;
if ((!s106e))
{
(s106e = (sf7e > 19.5));
}
if (s106e)
{
(_uvBianca = f_cella_int(221).z);
}
else
{
f_snoda_float4_float4_float4(sf77, sf78, sf79, _unormal.xyz, sf7d, sf7a);
f_drappeggia_float4(sf77, _unormal.xyz, sf7a, sf7d);
f_orla_float4_float4_float4(sf77, sf78, sf79, sf7a, sf7d);
f_accoscia_float4_float4_float4(sf77, sf78, sf79, sf7a, sf7d);
f_imbianca(sf7a, sf7d);
}
(_uvUvp = _uuvp);
{
float sf7f = floor((sc5b.z + 0.5));
float s1070 = {0};
if ((sf7f > 254.5))
{
(s1070 = 0.0);
}
else
{
(s1070 = floor(((sf7f / 16.0) + 0.00100000005)));
}
float sf80 = s1070;
float s1071 = {0};
if ((sf80 < 0.5))
{
(s1071 = -9.0);
}
else
{
(s1071 = ((sf80 - 8.0) / 6.0));
}
(_uvCav = s1071);
float s1072 = {0};
if ((sf7f > 254.5))
{
(s1072 = 255.0);
}
else
{
(s1072 = (sf7f - (sf80 * 16.0)));
}
(_uvChi = vec4_ctor(sc5b.xy, s1072, (mod_emu((sc5b.w + 0.100000001), 32.0) - 0.100000001)));
if ((sc5b.x > 63.5))
{
(_uvChi.x -= 49.0);
}
}
(_uvRest = _uposition);
if ((abs((_uvChi.w - 8.0)) < 0.100000001))
{
(_uvCav = sd6b);
}
float3 sf81 = sf7a;
(sf81 = mul(transpose(_unormalMatrix), sf81));
(_uvNormal = normalize(sf81));
float3 sf82 = (sf7d + f_soffia());
float4 sf83 = vec4_ctor(sf82, 1.0);
(sf83 = mul(transpose(_umodelViewMatrix), sf83));
(gl_Position = mul(transpose(_uprojectionMatrix), sf83));
bool s1074 = (sc5b.x > 24.5);
if (s1074)
{
(s1074 = (sc5b.x < 29.5));
}
bool s1073 = s1074;
if ((!s1073))
{
bool s1075 = (sc5b.x < 0.5);
if (s1075)
{
(s1075 = (abs((mod_emu((sc5b.w + 0.100000001), 32.0) - 7.0999999)) < 0.5));
}
(s1073 = s1075);
}
if (s1073)
{
float sf84 = clamp((0.0500000007 - (sf83.z * 0.00899999961)), 0.0599999987, lerp(0.0850000009, 0.189999998, smoothstep(24.0, 45.0, (-sf83.z))));
bool s1077 = (sc5b.x > 24.5);
if (s1077)
{
(s1077 = (sc5b.w < 63.5));
}
bool s1076 = s1077;
if (s1076)
{
(s1076 = (_uposition.y > 0.519999981));
}
if (s1076)
{
int s1078 = {0};
if ((_uposition.x < 0.0))
{
(s1078 = 213);
}
else
{
(s1078 = 212);
}
float sf85 = smoothstep(0.25, 1.37, f_cella_int(s1078).w);
int s1079 = {0};
if ((_uposition.x < 0.0))
{
(s1079 = 213);
}
else
{
(s1079 = 212);
}
(sf84 = (max(sf84, (0.0599999987 + (0.0829999968 * sf85))) * (1.0 - (0.850000024 * smoothstep(1.64999998, 2.0999999, f_cella_int(s1079).w)))));
}
(sf84 *= min(1.0, dot(sf77.xyz, sf77.xyz)));
(sf84 *= (1.0 - ((((0.899999976 * smoothstep(0.949999988, 0.800000012, dot(sf77.xyz, sf77.xyz))) * smoothstep(0.129999995, 0.0500000007, abs(_uposition.x))) * smoothstep(0.860000014, 0.779999971, _uposition.y)) * smoothstep(0.00999999978, -0.0399999991, _uposition.z))));
(sf84 *= (smoothstep(0.519999981, 0.703000009, _uposition.y) * (1.0 - smoothstep(0.879999995, 0.930000007, _uposition.y))));
bool s107a = (sc5b.x > 24.5);
if (s107a)
{
(s107a = (mod_emu(floor((sc5b.z + 0.5)), 16.0) == 13.0));
}
if (s107a)
{
(sf84 -= 0.0130000003);
}
if ((abs(sf84) > 9.99999975e-05))
{
float4 sf86 = mul(transpose(_uprojectionMatrix), (sf83 - vec4_ctor(0.0, 0.0, sf84, 0.0)));
(gl_Position.z = ((sf86.z / sf86.w) * gl_Position.w));
}
}
(_uvViewPosition = (-sf83.xyz));
float4 sf87 = vec4_ctor(sf82, 1.0);
(sf87 = mul(transpose(_umodelMatrix), sf87));
float3 sf88 = f_transformNormalByInverseViewMatrix(sf81, _uviewMatrix);
float4 sf89 = {0, 0, 0, 0};
(sf89 = (sf87 + vec4_ctor_int(((sf88 * _udirectionalLightShadows[0]._ushadowNormalBias) * 2.5), 0)));
(_uvDirectionalShadowCoord[0] = mul(transpose(_udirectionalShadowMatrix[0]), sf89));
(sf89 = (sf87 + vec4_ctor_int(((sf88 * _udirectionalLightShadows[1]._ushadowNormalBias) * 2.5), 0)));
(_uvDirectionalShadowCoord[1] = mul(transpose(_udirectionalShadowMatrix[1]), sf89));
(_uvFogDepth = (-sf83.z));
(_uvFoschiaDir = mul(sf83.xyz, transpose(mat3_ctor(_uviewMatrix))));
return generateOutput(input);
}

// INITIAL HLSL END



// VERTEX SHADER END
