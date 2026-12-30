// INITIAL HLSL BEGIN

#pragma warning( disable: 3081 3556 3557 3571 )
struct _sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct rm__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct std__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct std_rm__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct std_fp__sIncidentLight_0
{
    float3 _ucolor;
    float pad_0;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sIncidentLight_0
{
    float3 _ucolor;
    float pad_1;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct _sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(row_major)
struct rm__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(column_major)
struct std__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(row_major)
struct std_rm__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(column_major)
struct std_fp__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float pad_2;
    float3 _udirectSpecular;
    float pad_3;
    float3 _uindirectDiffuse;
    float pad_4;
    float3 _uindirectSpecular;
    float pad_5;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float pad_6;
    float3 _udirectSpecular;
    float pad_7;
    float3 _uindirectDiffuse;
    float pad_8;
    float3 _uindirectSpecular;
    float pad_9;
};
#pragma pack_matrix(column_major)
struct _sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(row_major)
struct rm__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(column_major)
struct std__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(row_major)
struct std_rm__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(column_major)
struct std_fp__sDirectionalLight_0
{
    float3 _udirection;
    float pad_10;
    float3 _ucolor;
    float pad_11;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLight_0
{
    float3 _udirection;
    float pad_12;
    float3 _ucolor;
    float pad_13;
};
#pragma pack_matrix(column_major)
struct _sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(row_major)
struct rm__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(column_major)
struct std__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(row_major)
struct std_rm__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(column_major)
struct std_fp__sHemisphereLight_0
{
    float3 _udirection;
    float pad_14;
    float3 _uskyColor;
    float pad_15;
    float3 _ugroundColor;
    float pad_16;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sHemisphereLight_0
{
    float3 _udirection;
    float pad_17;
    float3 _uskyColor;
    float pad_18;
    float3 _ugroundColor;
    float pad_19;
};
#pragma pack_matrix(column_major)
struct _sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(row_major)
struct rm__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(column_major)
struct std__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(row_major)
struct std_rm__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(column_major)
struct std_fp__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float pad_20;
    float3 _udiffuseContribution;
    float pad_21;
    float3 _uspecularColor;
    float pad_22;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float pad_23;
    float2 _udfg;
    float pad_24;
    float pad_25;
    float3 _umultiScatteringCompensation;
    float pad_26;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float pad_27;
    float3 _udiffuseContribution;
    float pad_28;
    float3 _uspecularColor;
    float pad_29;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float pad_30;
    float2 _udfg;
    float pad_31;
    float pad_32;
    float3 _umultiScatteringCompensation;
    float pad_33;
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
    float pad_34;
    float pad_35;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_36;
    float pad_37;
};
#pragma pack_matrix(column_major)
float float_ctor(bool x0)
{
    return float(x0);
}
float float_ctor_int(int x0)
{
    return float(x0);
}
float2 vec2_ctor(float x0, float x1)
{
    return float2(x0, x1);
}
float3 vec3_ctor(bool3 x0)
{
    return float3(x0);
}
float3 vec3_ctor(float x0)
{
    return float3(x0, x0, x0);
}
float3 vec3_ctor(float x0, float x1, float x2)
{
    return float3(x0, x1, x2);
}
float3 vec3_ctor(float x0, float2 x1)
{
    return float3(x0, x1);
}
float3 vec3_ctor(float2 x0, float x1)
{
    return float3(x0, x1);
}
float3 vec3_ctor(float3 x0)
{
    return float3(x0);
}
float3x3 mat3_ctor(float3 x0, float3 x1, float3 x2)
{
    return float3x3(x0, x1, x2);
}
float4 vec4_ctor(float x0, float x1, float x2, float x3)
{
    return float4(x0, x1, x2, x3);
}
float4 vec4_ctor(float2 x0, float2 x1)
{
    return float4(x0, x1);
}
float4 vec4_ctor(float3 x0, float x1)
{
    return float4(x0, x1);
}
int int_ctor(float x0)
{
    return int(x0);
}
int2 ivec2_ctor(float2 x0)
{
    return int2(x0);
}
int2 ivec2_ctor_int_int(int x0, int x1)
{
    return int2(x0, x1);
}
int3 ivec3_ctor(float3 x0)
{
    return int3(x0);
}
int4 ivec4_ctor_float4(float4 x0)
{
    return int4(x0);
}
// Uniforms

uniform float4x4 _uviewMatrix : register(c0);
uniform bool _uisOrthographic : register(c4);
uniform float _utoneMappingExposure : register(c5);
uniform float3 _udiffuse : register(c6);
uniform float3 _uemissive : register(c7);
uniform float _uopacity : register(c8);
uniform float _uuPassoStampa : register(c9);
uniform float _uora : register(c10);
uniform bool _ureceiveShadow : register(c11);
uniform float3 _uambientLightColor : register(c12);
uniform _sDirectionalLight_0 _udirectionalLights[1] : register(c13);
uniform _sHemisphereLight_0 _uhemisphereLights[1] : register(c15);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[1] : register(c18);
uniform float _useraLume : register(c20);
static const uint _uossaT = 0;
static const uint _utinteT = 1;
static const uint _uscritte = 2;
static const uint _udfgLUT = 3;
static const uint _udirectionalShadowMap[1] = {4};
uniform Texture2D<float4> textures2D[5] : register(t0);
uniform SamplerState samplers2D[5] : register(s0);
static const uint _urilievo = 5;
static const uint _umasch = 6;
static const uint _upelli = 7;
static const uint textureIndexOffset2DArray = 5;
static const uint samplerIndexOffset2DArray = 5;
uniform Texture2DArray<float4> textures2DArray[3] : register(t5);
uniform SamplerState samplers2DArray[3] : register(s5);
#define ANGLE_USES_DISCARD_REWRITING
#ifdef ANGLE_ENABLE_LOOP_FLATTEN
#define LOOP [loop]
#define FLATTEN [flatten]
#else
#define LOOP
#define FLATTEN
#endif
// Varyings
static  float3 _uvViewPosition = {0, 0, 0};
static  float2 _uvUvp = {0, 0};
static  float3 _uvRest = {0, 0, 0};
static  float _uvCav = {0};
static nointerpolation float4 _uvChi = {0, 0, 0, 0};
static nointerpolation float _uvDis = {0};
static nointerpolation float _uvVia = {0};
static  float _uvAlt = {0};
static  float _uvEsce = {0};
static nointerpolation float4 _uvCopre = {0, 0, 0, 0};
static nointerpolation float _uvPortato = {0};
static nointerpolation float _uvBianca = {0};
static  float3 _uvNormal = {0, 0, 0};
static  float4 _uvDirectionalShadowCoord[1] = {0, 0, 0, 0};

static float4 out_pc_fragColor = {0, 0, 0, 0};
static float4 gl_FragCoord = float4(0, 0, 0, 0);
static bool gl_FrontFacing = false;

cbuffer DriverConstants : register(b1)
{
    float4 dx_ViewCoords : packoffset(c1);
    float2 dx_FragCoordOffset : packoffset(c3);
    float3 dx_DepthFront : packoffset(c2);
    float2 dx_ViewScale : packoffset(c3.z);
    uint dx_Misc : packoffset(c2.w);
    struct SamplerMetadata
    {
        int baseLevel;
        int wrapModes;
        int2 padding;
        int4 intBorderColor;
    };
    SamplerMetadata samplerMetadata[8] : packoffset(c4);
};

float4 gl_texture2DLod(uint samplerIndex, float2 t, float lod)
{
    return textures2D[samplerIndex].SampleLevel(samplers2D[samplerIndex], float2(t.x, t.y), lod);
}

float4 gl_texture2DFetch(uint samplerIndex, int2 t, int mip)
{
    return textures2D[samplerIndex].Load(int3(t.x, t.y, mip));
}

float4 gl_texture2DGrad(uint samplerIndex, float2 t, float2 ddx, float2 ddy)
{
    return textures2D[samplerIndex].SampleGrad(samplers2D[samplerIndex], float2(t.x, t.y), ddx, ddy);
}

float4 gl_texture2DArray(uint samplerIndex, float3 t)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].Sample(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z));
}

float4 gl_texture2DArray(uint samplerIndex, float3 t, float bias)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].SampleBias(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), bias);
}

float4 gl_texture2DArrayGrad(uint samplerIndex, float3 t, float2 ddx, float2 ddy)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].SampleGrad(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), ddx, ddy);
}

#define GL_USES_FRAG_COORD
#define GL_USES_FRONT_FACING
float atan_emu(float y, float x)
{
    if(x == 0 && y == 0) x = 1;
    return atan2(y, x);
}


float mod_emu(float x, float y)
{
    return x - y * floor(x / y);
}


;
;
;
;
;
;
static float sc9c = {0};
static float sc9d = {0};
static float sc9e = {0};
static float sc9f = {0};
static float sca0 = {0};
static float3 sca1 = {0, 0, 0};
static float sca2 = {0};
static float sca3 = {0.0};
static float4 sd33 = {99.0, 0.0, 1.0, 0.0};
static float3 s1065 = {0, 0, 0};
static float s1066 = {0.0};
static float s1067 = {0};
static float s1068 = {1.0};
float3 f_RRTAndODTFit(in float3 sbc5)
{
float3 sbc6 = ((sbc5 * (sbc5 + 0.0245785993)) - 9.05370034e-05);
float3 sbc7 = ((sbc5 * ((0.983729005 * sbc5) + 0.432951003)) + 0.238080993);
return (sbc6 / sbc7);
}
float3 f_ACESFilmicToneMapping(in float3 sbc9)
{
(sbc9 *= (_utoneMappingExposure / 0.600000024));
(sbc9 = mul(transpose(float3x3(0.597190022, 0.0759999976, 0.0284000002, 0.354579985, 0.908339977, 0.133829996, 0.0482299998, 0.0156599991, 0.837769985)), sbc9));
(sbc9 = f_RRTAndODTFit(sbc9));
(sbc9 = mul(transpose(float3x3(1.60475004, -0.102080002, -0.00326999999, -0.531080008, 1.10812998, -0.0727600008, -0.0736699998, -0.00604999997, 1.07602)), sbc9));
return clamp(sbc9, 0.0, 1.0);
}
float3 f_toneMapping(in float3 sbe5)
{
return f_ACESFilmicToneMapping(sbe5);
}
float4 f_sRGBTransferOETF_float4(in float4 sbeb)
{
return vec4_ctor(lerp(((pow(sbeb.xyz, float3(0.416660011, 0.416660011, 0.416660011)) * 1.05499995) - float3(0.0549999997, 0.0549999997, 0.0549999997)), (sbeb.xyz * 12.9200001), vec3_ctor((sbeb.xyz <= float3(0.00313080009, 0.00313080009, 0.00313080009)))), sbeb.w);
}
float4 f_linearToOutputTexel_float4(in float4 sbed)
{
return f_sRGBTransferOETF_float4(vec4_ctor(mul(transpose(float3x3(1.0, 0.0, -0.0, -0.0, 1.0, -0.0, -0.0, 0.0, 1.0)), sbed.xyz), sbed.w));
}
float f_pow2(const float sbf8)
{
return (sbf8 * sbf8);
}
float f_pow4(const float sbfe)
{
float sbff = (sbfe * sbfe);
return (sbff * sbff);
}
float3 f_BRDF_Lambert(const float3 sc1f)
{
return (0.318309873 * sc1f);
}
float3 f_F_Schlick(const float3 sc21, const float sc22, const float sc23)
{
float sc24 = exp2((((-5.55472994 * sc23) - 6.98316002) * sc23));
return ((sc21 * (1.0 - sc24)) + (sc22 * sc24));
}
float f_cresta(in float sc2b)
{
float sc2c = (0.5 - (0.5 * cos((6.28318024 * (sc2b + (0.0549999997 * sin((6.28318024 * sc2b))))))));
return (((sc2c * sc2c) * (1.45000005 - (0.449999988 * sc2c))) - 0.360000014);
}
float f_storto(in float3 sc2e)
{
return ((0.5 * sin((((sc2e.x * 31.0) + (sc2e.y * 19.0)) + 1.0))) + (0.5 * sin((((sc2e.y * 43.0) - (sc2e.z * 37.0)) + (sc2e.x * 11.0)))));
}
float f_pSnodo(in float3 sc30, in float3 sc31, in float3 sc32, in float3 sc33, in float sc34, in float sc35, in float sc36)
{
float3 sc37 = (sc30 - sc31);
float sc38 = dot(sc37, sc32);
bool s130b = (sc34 < 0.0599999987);
if ((!s130b))
{
(s130b = (abs(sc38) > (sc35 * 3.20000005)));
}
if (s130b)
{
return 0.0;
}
float sc39 = dot(normalize(((sc37 - (sc32 * sc38)) + 9.99999975e-06)), sc33);
float sc3a = smoothstep(0.100000001, 1.5, sc34);
float sc3b = ((1.0 - sc39) * sc35);
float sc3c = (length(vec2_ctor(sc38, sc3b)) / sc35);
float sc3d = f_storto(sc30);
if ((sc35 > 0.0700000003))
{
float sc3e = (sc37.x / sc35);
float sc3f = (sc38 / (sc35 * sc36));
float sc40 = (1.0 - smoothstep(0.0, 0.720000029, abs((((sc3f + 0.670000017) + (0.289999992 * sc3e)) + (0.129999995 * sc3d)))));
float sc41 = (1.0 - smoothstep(0.0, 0.779999971, abs((((sc3f - 0.5) - (0.180000007 * sc3e)) + (0.119999997 * sc3d)))));
float sc42 = (1.0 - smoothstep(0.0, 0.920000017, abs(((sc3f + (0.189999998 * sc3e)) - (0.129999995 * sc3d)))));
float sc43 = ((((0.0460000001 * sc40) * (1.0 - smoothstep(-0.360000014, 0.74000001, sc3e))) + ((0.0659999996 * sc41) * smoothstep(-0.670000017, 0.430000007, sc3e))) + (0.0460000001 * sc42));
float sc44 = smoothstep(0.319999993, 0.899999976, ((-sc3e) * sign(sc31.x)));
float sc45 = (sc44 * smoothstep(-0.400000006, -0.200000003, (sc37.z / sc35)));
return (((sc3a * sc35) * smoothstep((0.0799999982 - (0.400000006 * sc45)), 0.850000024, sc39)) * sc43);
}
float sc46 = (atan_emu(sc38, (sc3b + (sc35 * 0.620000005))) / 3.14159012);
float sc47 = f_cresta((((((sc46 * 5.4000001) / sc36) + 0.300000012) + (0.340000004 * sc3d)) + (0.119999997 * sc3c)));
float sc48 = ((smoothstep(-0.949999988, 0.449999988, sc39) * exp((((-sc3c) * sc3c) * 0.300000012))) * (0.720000029 + (0.550000012 * sc3d)));
return (((sc3a * smoothstep(3.20000005, 2.29999995, (abs(sc38) / sc35))) * sc35) * (((0.300000012 * sc48) * sc47) + ((0.0350000001 * smoothstep(0.200000003, 1.0, sc39)) * exp((((-sc3c) * sc3c) * 1.39999998)))));
}
float f_pSpalla_float4(in float3 sc4a, in float4 sc4b, in float sc4c)
{
float sc4d = smoothstep(-0.449999988, 0.75, sc4b.w);
if ((sc4d < 0.0199999996))
{
return 0.0;
}
float s130c = {0};
if ((sc4a.x < 0.0))
{
(s130c = -1.0);
}
else
{
(s130c = 1.0);
}
float sc4e = s130c;
float3 sc4f = (sc4a - sc4b.xyz);
(sc4f.x *= sc4e);
float sc50 = f_storto(sc4a);
float sc51 = exp(((-dot((sc4f - float3(-0.0450000018, 0.0599999987, 0.0)), (sc4f - float3(-0.0450000018, 0.0599999987, 0.0)))) / 0.00600000005));
float sc52 = ((0.0149999997 * sc51) * f_cresta((((sc4f.x + (0.219999999 * abs(sc4f.z))) + (0.0120000001 * sc50)) / (0.0460000001 * sc4c))));
float2 sc53 = vec2_ctor(((-sc4f.x) - 0.0149999997), ((-sc4f.y) - 0.0350000001));
float sc54 = length(sc53);
float sc55 = atan_emu(sc53.y, sc53.x);
float sc56 = (0.100000001 + (0.0700000003 * sc50));
(sc52 += (((((0.0120000001 * smoothstep(0.0350000001, 0.100000001, sc54)) * exp((((-sc54) * sc54) / ((sc56 * sc56) + 0.0120000001)))) * smoothstep(-0.899999976, -0.100000001, sc55)) * smoothstep(1.89999998, 1.20000005, sc55)) * f_cresta((((((sc55 * 1.54999995) / sc4c) + (sc54 * 2.20000005)) + (0.449999988 * sc50)) + 0.200000003))));
return (sc4d * sc52);
}
float f_pVita_float4(in float3 sc58, in float4 sc59, in float sc5a)
{
float sc5b = atan_emu(sc58.x, (sc58.z + 0.00999999978));
float sc5c = (sc58.y - sc59.w);
float sc5d = f_storto((sc58 * float3(0.600000024, 0.800000012, 0.600000024)));
float sc5e = exp((((-sc5c) * sc5c) / 0.0170000009));
if ((sc5e < 0.0299999993))
{
return 0.0;
}
float sc5f = (sc59.x * cos(sc5b));
float sc60 = ((-sc59.y) * sin(sc5b));
float sc61 = smoothstep(0.100000001, 0.850000024, (sc5f + sc60));
float sc62 = ((sc5c + (0.0219999999 * cos((sc5b * 2.0)))) + (0.0120000001 * sc5d));
return (sc5e * (((0.023 * sc61) * f_cresta(((sc62 / (0.0469999984 * sc5a)) + 0.400000006))) + ((0.00749999983 * smoothstep(0.119999997, 0.699999988, abs(sc59.z))) * f_cresta((((sc5c + ((sign(sc59.z) * sc5b) * 0.100000001)) / (0.0520000011 * sc5a)) + (0.300000012 * sc5d))))));
}
float f_pAnca_float4(in float3 sc64, in float4 sc65, in float sc66)
{
float sc67 = smoothstep(0.25, 1.5, sc65.w);
float2 sc68 = vec2_ctor((abs(sc64.x) - abs(sc65.x)), (sc64.y - sc65.y));
float sc69 = ((sc68.y + 0.0920000002) - (0.479999989 * sc68.x));
float sc6a = ((0.00899999961 * (1.0 - smoothstep(0.0, (0.0540000014 * sc66), abs(sc69)))) - (0.00300000003 * (1.0 - smoothstep(0.0, (0.0329999998 * sc66), abs((sc69 + 0.0540000014))))));
return (((sc67 * sc6a) * smoothstep(-0.0299999993, 0.0500000007, sc64.z)) * (1.0 - smoothstep(0.0399999991, 0.119999997, abs(sc68.x))));
}
float f_formaGamba(in float sc6c, in float sc6d, in float sc6e)
{
float sc6f = ((sc6c - 0.174999997) / 0.104999997);
float sc70 = ((sc6c + 0.125) / 0.061999999);
float sc71 = ((sc6c + 0.0520000011) / 0.0340000018);
float sc72 = ((sc6c - 0.0780000016) / 0.0320000015);
float sc73 = (sc6c / 0.0359999985);
return (((((((0.00800000038 * sc6d) * sc6d) * exp(((-sc6f) * sc6f))) + (((0.00999999978 * sc6e) * sc6e) * exp(((-sc70) * sc70)))) - ((0.00600000005 * (0.349999994 + (0.649999976 * sc6e))) * exp(((-sc71) * sc71)))) - ((0.00449999981 * sc6d) * exp(((-sc72) * sc72)))) + ((((0.00749999983 * sc6d) * sc6d) * sc6d) * exp(((-sc73) * sc73))));
}
float f_pGamba_float4(in float3 sc7b, in float4 sc7c, in float sc7d)
{
bool s130d = (sc7b.y > 0.819999993);
if ((!s130d))
{
(s130d = (sc7b.y < 0.129999995));
}
if (s130d)
{
return 0.0;
}
float s130e = {0};
if ((sc7b.x < 0.0))
{
(s130e = -1.0);
}
else
{
(s130e = 1.0);
}
float sc7e = s130e;
float sc7f = (sc7b.y - sc7c.y);
float sc80 = smoothstep(0.150000006, 1.35000002, sc7c.w);
float sc81 = f_storto((sc7b * float3(1.0, 0.699999988, 1.0)));
float sc82 = {0.0};
float2 sc83 = vec2_ctor((abs(sc7b.x) - 0.108999997), (sc7b.z - 0.00400000019));
float sc84 = length(sc83);
float2 sc85 = (sc83 / max(sc84, 0.00999999978));
float sc86 = max(sc85.y, 0.0);
float sc87 = max((-sc85.y), 0.0);
if ((sc84 < 0.0199999996))
{
return 0.0;
}
(sc82 += f_formaGamba(sc7f, sc86, sc87));
float sc88 = (smoothstep(0.150000006, 0.189999998, sc7b.y) * smoothstep(0.435000002, 0.284999996, sc7b.y));
if ((sc88 > 0.00999999978))
{
float sc89 = (((sc7b.y + ((0.0130000003 * sin(((sc85.x * 1.70000005) + (sc7e * 1.29999995)))) * sc85.y)) + (0.0109999999 * sc81)) / (0.0540000014 * sc7d));
float sc8a = (0.579999983 + (0.419999987 * sin((((sc85.x * 2.29999995) + ((sc85.y * 1.60000002) * sc7e)) + (sc7b.y * 41.0)))));
(sc82 += ((((0.0149999997 * sc88) * sc8a) * (0.800000012 + ((0.449999988 * sc80) * sc86))) * f_cresta(sc89)));
}
bool s130f = (sc80 > 0.00999999978);
if (s130f)
{
(s130f = (abs(sc7f) < 0.150000006));
}
if (s130f)
{
float sc8b = (smoothstep(0.100000001, 0.850000024, sc87) * smoothstep(0.144999996, 0.0549999997, abs(sc7f)));
(sc82 += (((sc80 * 0.0109999999) * sc8b) * f_cresta(((((sc7f + ((0.0199999996 * sc85.x) * sc7e)) + (0.00800000038 * sc81)) / (0.0500000007 * sc7d)) + 0.5))));
float sc8c = ((abs(sc85.x) * smoothstep(0.0199999996, 0.400000006, sc85.y)) * smoothstep(0.899999976, 0.550000012, sc85.y));
(sc82 += ((((sc80 * 0.00350000011) * sc8c) * smoothstep(0.129999995, 0.0399999991, abs(sc7f))) * f_cresta(((((abs(sc7f) - (0.0340000018 * sc85.y)) + (0.00600000005 * sc81)) / (0.0439999998 * sc7d)) + 0.300000012))));
}
return sc82;
}
float f_passoTuta(in bool sca5, in bool sca6)
{
float s1310 = {0};
if ((sca5 && sca6))
{
(s1310 = 3.58585858);
}
else
{
(s1310 = 3.5999999);
}
return s1310;
}
float3 f_puntoTuta(in float sca8, in float sca9, in float scaa, in float scab, in float scac)
{
float scad = abs((frac((sca9 / scaa)) - 0.5));
float scae = (1.0 - smoothstep(0.159999996, 0.469999999, (scac / scaa)));
float scaf = lerp(0.74000001, (1.0 - smoothstep(0.310000002, 0.430000007, scad)), scae);
float scb0 = (0.300000012 + (0.5 * scab));
float scb1 = ((1.0 - smoothstep(max(0.0, (0.600000024 - scb0)), scb0, sca8)) * min(1.0, (0.600000024 / scb0)));
float scb2 = ((scb1 * scaf) * (1.0 - smoothstep(1.60000002, 3.79999995, scab)));
float scb3 = (scb2 * (1.0 - ((0.550000012 * smoothstep(0.0399999991, 0.389999986, scad)) * scae)));
float scb4 = ((scb1 * smoothstep(0.360000014, 0.479999989, scad)) * (1.0 - smoothstep(0.180000007, 0.649999976, max(scab, scac))));
return vec3_ctor(scb2, scb3, scb4);
}
float f_intreccioTuta(in float scb6, in float scb7)
{
return (sin((scb6 * 6.28318548)) * (1.0 - smoothstep(0.140000001, 0.460000008, scb7)));
}
float3 f_tessutoCucito(in float2 scb9, in float3 scba, in float3 scbb, in float3 scbc, inout float scbd, inout float scbe)
{
float scbf = (scb9.x * 8.0);
float scc0 = floor(scbf);
float scc1 = clamp(((frac(scbf) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float scc2 = (scb9.y * 2000.0);
bool scc3 = (scc0 == 4.0);
bool scc4 = (scc0 == 5.0);
bool scc5 = (scc0 == 6.0);
bool scc6 = (scc2 > 180.0);
bool s1311 = scc5;
if ((!s1311))
{
bool s1312 = scc3;
if (s1312)
{
(s1312 = (!scc6));
}
(s1311 = s1312);
}
bool scc7 = s1311;
float s1313 = {0};
if (scc6)
{
(s1313 = 200.0);
}
else
{
(s1313 = 0.0);
}
(scc2 -= s1313);
float s1314 = {0};
if (scc5)
{
(s1314 = 120.0);
}
else
{
float s1315 = {0};
if (scc4)
{
(s1315 = 154.0);
}
else
{
float s1316 = {0};
if (scc3)
{
float s1317 = {0};
if (scc6)
{
(s1317 = 87.0);
}
else
{
(s1317 = 40.0);
}
(s1316 = s1317);
}
else
{
float s1318 = {0};
if (scc6)
{
(s1318 = 44.0);
}
else
{
(s1318 = 130.0);
}
(s1316 = s1318);
}
(s1315 = s1316);
}
(s1314 = s1315);
}
float scc8 = s1314;
float s1319 = {0};
if (scc5)
{
(s1319 = 540.0);
}
else
{
float s131a = {0};
if (scc4)
{
(s131a = 180.0);
}
else
{
float s131b = {0};
if (scc3)
{
float s131c = {0};
if (scc6)
{
(s131c = 28.0);
}
else
{
(s131c = 355.0);
}
(s131b = s131c);
}
else
{
float s131d = {0};
if ((scc0 == 3.0))
{
(s131d = 19.0);
}
else
{
(s131d = 116.0);
}
(s131b = s131d);
}
(s131a = s131b);
}
(s1319 = s131a);
}
float scc9 = s1319;
float scca = (scc1 * scc9);
float s131e = {0};
if (scc7)
{
(s131e = 999.0);
}
else
{
(s131e = min(scca, (scc9 - scca)));
}
float sccb = s131e;
float sccc = min(scc2, (scc8 - scc2));
float sccd = min(sccb, sccc);
float2 scce = max(float2(0.0799999982, 0.0799999982), fwidth(vec2_ctor(scca, scc2)));
bool sccf = (sccb < sccc);
float3 s131f = {0, 0, 0};
if (scc3)
{
(s131f = scbb);
}
else
{
(s131f = scba);
}
float3 scd0 = s131f;
if (scc5)
{
(scd0 = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), scba, 0.119999997));
}
if (scc4)
{
(scd0 = ((scba * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s1320 = {0};
if ((scc0 == 3.0))
{
(s1320 = 2.5999999);
}
else
{
(s1320 = 4.0);
}
float scd1 = abs((sccd - s1320));
if (scc4)
{
(scd1 = min(scd1, abs((sccd - 8.0))));
float scd2 = min(abs((scc2 - 46.0)), abs((scc2 - 108.0)));
bool s1321 = (scd2 < scd1);
if (s1321)
{
(s1321 = (sccb > 8.0));
}
if (s1321)
{
(scd1 = scd2);
(sccf = false);
}
}
float s1322 = {0};
if (sccf)
{
(s1322 = scce.x);
}
else
{
(s1322 = scce.y);
}
float scd3 = s1322;
float s1323 = {0};
if (sccf)
{
(s1323 = scce.y);
}
else
{
(s1323 = scce.x);
}
float scd4 = s1323;
float s1324 = {0};
if (sccf)
{
(s1324 = scc2);
}
else
{
(s1324 = scca);
}
float scd5 = s1324;
float3 scd6 = f_puntoTuta(scd1, scd5, f_passoTuta(scc3, scc7), scd3, scd4);
float scd7 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scd3 * 0.5)), scd1)) * (1.0 - smoothstep(1.45000005, 4.0, scd3)));
float scd8 = (1.0 - smoothstep(0.0, 2.79999995, sccd));
(scd0 *= (((1.0 - (0.209999993 * scd7)) - (0.170000002 * scd8)) - (0.230000004 * scd6.z)));
float scd9 = (1.0 - smoothstep(0.200000003, 1.60000002, abs((sccd - 1.60000002))));
float s1325 = {0};
if (scc3)
{
(s1325 = 0.75999999);
}
else
{
(s1325 = 0.239999995);
}
(scd0 = lerp(scd0, lerp(scd0, scbc, 0.189999998), (scd9 * s1325)));
float3 scda = min(float3(0.779999971, 0.779999971, 0.779999971), ((scd0 * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(scd0 = lerp(scd0, scda, scd6.x));
(scbd += ((((0.000260000001 * scd9) - (0.000180000003 * scd7)) + (0.00033000001 * scd6.y)) - (0.000119999997 * scd6.z)));
float s1326 = {0};
if (scc3)
{
(s1326 = 0.270000011);
}
else
{
(s1326 = 0.449999988);
}
float s1327 = {0};
if (scc3)
{
(s1327 = 0.0);
}
else
{
float s1328 = {0};
if (scc5)
{
(s1328 = 0.25);
}
else
{
(s1328 = 0.140000001);
}
(s1327 = s1328);
}
float scdb = ((scc2 * s1326) + (scca * s1327));
float scdc = f_intreccioTuta(scdb, fwidth(scdb));
float scdd = (f_intreccioTuta(scca, scce.x) * (1.0 - scd6.x));
float s1329 = {0};
if ((scc5 || scc3))
{
(s1329 = 0.129999995);
}
else
{
(s1329 = 0.0549999997);
}
(scd0 *= ((1.0 + (scdc * s1329)) + (0.0480000004 * scdd)));
float s132a = {0};
if (scc3)
{
(s132a = 0.00026999999);
}
else
{
(s132a = 9.00000014e-05);
}
(scbd += ((scdc * s132a) + (3.50000009e-05 * scdd)));
float s132b = {0};
if (scc3)
{
(s132b = 0.910000026);
}
else
{
float s132c = {0};
if (scc5)
{
(s132c = 0.670000017);
}
else
{
float s132d = {0};
if (scc4)
{
(s132d = 0.850000024);
}
else
{
(s132d = 0.810000002);
}
(s132c = s132d);
}
(s132b = s132c);
}
(scbe = (((s132b - (0.0850000009 * scd6.y)) + (0.0350000001 * scdc)) + (0.0179999992 * scdd)));
return scd0;
}
float3 f_davantiPista_int(in float scdf, in int sce0, in float3 sce1, in float3 sce2, in float3 sce3)
{
if ((sce0 < 0))
{
return lerp(sce1, sce2, step(1.31799996, scdf));
}
if ((sce0 > 6))
{
(sce0 -= 7);
}
if ((sce0 == 1))
{
float3 s132e = {0, 0, 0};
if ((scdf > 1.38300002))
{
(s132e = sce2);
}
else
{
float3 s132f = {0, 0, 0};
if ((scdf > 1.35300004))
{
(s132f = sce3);
}
else
{
(s132f = sce1);
}
(s132e = s132f);
}
return s132e;
}
if ((sce0 == 2))
{
float3 s1330 = {0, 0, 0};
if ((scdf > 1.30400002))
{
(s1330 = sce3);
}
else
{
float3 s1331 = {0, 0, 0};
if ((scdf > 1.17799997))
{
(s1331 = sce2);
}
else
{
(s1331 = sce1);
}
(s1330 = s1331);
}
return s1330;
}
if ((sce0 == 3))
{
float3 s1332 = {0, 0, 0};
if ((scdf > 1.38300002))
{
(s1332 = sce2);
}
else
{
(s1332 = sce1);
}
return s1332;
}
if ((sce0 == 4))
{
float3 s1333 = {0, 0, 0};
if ((scdf > 1.30400002))
{
(s1333 = sce1);
}
else
{
(s1333 = sce2);
}
return s1333;
}
if ((sce0 == 5))
{
float3 s1334 = {0, 0, 0};
if ((scdf > 1.30400002))
{
(s1334 = sce1);
}
else
{
float3 s1335 = {0, 0, 0};
if ((scdf > 1.17799997))
{
(s1335 = sce3);
}
else
{
(s1335 = sce2);
}
(s1334 = s1335);
}
return s1334;
}
if ((sce0 == 6))
{
float3 s1336 = {0, 0, 0};
bool s1337 = (scdf > 1.35300004);
if (s1337)
{
(s1337 = (scdf < 1.38300002));
}
if (s1337)
{
(s1336 = sce3);
}
else
{
(s1336 = sce1);
}
return s1336;
}
return sce1;
}
float3 f_rifinituraTuta(in float sce5, in float sce6, in float3 sce7, in float3 sce8, in float3 sce9, in float3 scea, in float sceb, inout float scec, inout float sced, inout float scee, inout float scef)
{
float scf0 = floor((sce6 / 100.0));
float scf1 = (sce6 - (floor((sce6 / 200.0)) * 200.0));
float3 scf2 = {0, 0, 0};
(scee = 0.0);
(scef = 1.0);
(sced = 0.819999993);
bool s1338 = (scf0 > 11.5);
if (s1338)
{
(s1338 = (scf0 < 13.5));
}
if (s1338)
{
float scf3 = (scf1 / 10.0);
(scf2 = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, scf3)));
(scee = 0.850000024);
(scef = 0.0);
(sced = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, scf3)));
return scf2;
}
bool s1339 = (scf0 > 13.5);
if (s1339)
{
(s1339 = (scf0 < 15.5));
}
if (s1339)
{
(scf2 = float3(0.0219999999, 0.0240000002, 0.0280000009));
(sced = 0.439999998);
(scef = 0.0);
return scf2;
}
bool s133a = (scf0 > 9.5);
if (s133a)
{
(s133a = (scf0 < 11.5));
}
if (s133a)
{
float scf4 = frac(((scf1 / 1.70000005) + (sce5 * 2.0)));
float scf5 = (smoothstep(0.0500000007, 0.5, scf4) * smoothstep(1.0, 0.550000012, scf4));
(scf2 = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sce9, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((scf1 / 5.0999999) - sce5)))) * (0.600000024 + (0.600000024 * scf5))));
(sced = 0.779999971);
return scf2;
}
bool s133b = (scf0 > 15.5);
if (s133b)
{
(s133b = (scf0 < 17.5));
}
if (s133b)
{
(scf2 = float3(0.800000012, 0.819999993, 0.839999974));
(scf2 = lerp(scf2, float3(0.0299999993, 0.170000002, 0.419999987), step(48.0, scf1)));
(scf2 = lerp(scf2, float3(0.800000012, 0.200000003, 0.0500000007), (step(44.0, scf1) * step(scf1, 48.0))));
float scf6 = ((((step(12.0, scf1) * step(scf1, 26.0)) * step(0.119999997, sce5)) * step(sce5, 0.879999995)) * step(0.449999988, frac(((sce5 * 23.0) + (0.600000024 * sin((sce5 * 61.0)))))));
(scf2 = lerp(scf2, float3(0.0299999993, 0.0299999993, 0.0299999993), scf6));
(scf2 = lerp(scf2, float3(0.25, 0.25, 0.25), ((((step(0.119999997, sce5) * step(sce5, (0.300000012 + (0.25 * step(0.5, frac((scf1 * 0.0829999968))))))) * step(31.0, scf1)) * step(scf1, 41.0)) * step(0.550000012, frac((scf1 / 5.0))))));
(sced = 0.219999999);
(scef = 0.0);
return scf2;
}
bool s133c = (scf0 > 7.5);
if (s133c)
{
(s133c = (scf0 < 8.5));
}
if (s133c)
{
float scf7 = (abs((sce5 - 0.5)) * 2.0);
(scf2 = lerp(lerp(sce9, float3(0.600000024, 0.620000005, 0.639999986), 0.720000029), (sce7 * 0.550000012), smoothstep(0.620000005, 0.800000012, scf7)));
(sced = 0.400000006);
(scef = 0.300000012);
(scec += (0.000119999997 * (1.0 - (scf7 * scf7))));
return scf2;
}
if ((scf0 > 18.5))
{
float scf8 = (min(sce5, (1.0 - sce5)) * 20.0);
float scf9 = max(0.0799999982, fwidth(scf1));
(scf2 = lerp(float3(0.0299999993, 0.0329999998, 0.0399999991), sce7, 0.100000001));
float scfa = f_intreccioTuta((scf1 / 1.60000002), (scf9 / 1.60000002));
(scf2 *= (1.0 + (0.280000001 * scfa)));
float3 scfb = f_puntoTuta(abs((scf8 - 2.4000001)), scf1, 3.4000001, max(0.0799999982, (fwidth(sce5) * 20.0)), scf9);
(scf2 = lerp(scf2, float3(0.159999996, 0.170000002, 0.189999998), (scfb.x * 0.800000012)));
(scec += ((7.9999998e-05 * scfa) + (0.000300000014 * scfb.y)));
(sced = 0.879999995);
return scf2;
}
bool scfc = (scf0 < 3.5);
bool s133d = (scf0 > 3.5);
if (s133d)
{
(s133d = (scf0 < 5.5));
}
bool scfd = s133d;
bool s133e = (scf0 > 5.5);
if (s133e)
{
(s133e = (scf0 < 7.5));
}
bool scfe = s133e;
bool s133f = (scf0 > 8.5);
if (s133f)
{
(s133f = (scf0 < 9.5));
}
bool scff = s133f;
bool sd00 = (scf0 > 17.5);
if ((scff || sd00))
{
(scf1 = mod_emu(sce6, 100.0));
}
float s1340 = {0};
if (scfc)
{
(s1340 = 138.0);
}
else
{
float s1341 = {0};
if (scfd)
{
(s1341 = 147.0);
}
else
{
float s1342 = {0};
if (scfe)
{
(s1342 = 46.0);
}
else
{
float s1343 = {0};
if (scff)
{
(s1343 = 68.0);
}
else
{
(s1343 = 560.0);
}
(s1342 = s1343);
}
(s1341 = s1342);
}
(s1340 = s1341);
}
float sd01 = s1340;
float s1344 = {0};
if (scfc)
{
(s1344 = 150.0);
}
else
{
float s1345 = {0};
if (scfd)
{
(s1345 = 45.0);
}
else
{
float s1346 = {0};
if (scfe)
{
(s1346 = 655.0);
}
else
{
float s1347 = {0};
if (scff)
{
(s1347 = 70.0);
}
else
{
(s1347 = 38.0);
}
(s1346 = s1347);
}
(s1345 = s1346);
}
(s1344 = s1345);
}
float sd02 = s1344;
if (scfe)
{
(scf1 *= 3.44700003);
}
float2 sd03 = vec2_ctor((sce5 * sd01), scf1);
float2 sd04 = max(float2(0.0799999982, 0.0799999982), fwidth(sd03));
float s1348 = {0};
if (sd00)
{
(s1348 = 999.0);
}
else
{
(s1348 = min(sd03.x, (sd01 - sd03.x)));
}
float sd05 = s1348;
float sd06 = min(scf1, (sd02 - scf1));
float sd07 = min(sd05, sd06);
bool sd08 = (sd05 < sd06);
float3 s1349 = {0, 0, 0};
if (sd00)
{
float3 s134a = {0, 0, 0};
if ((sceb > 0.5))
{
(s134a = sce7);
}
else
{
(s134a = scea);
}
float s134b = {0};
if ((sceb > 0.5))
{
(s134b = 0.300000012);
}
else
{
(s134b = 0.519999981);
}
(s1349 = lerp(s134a, float3(0.0199999996, 0.0219999999, 0.0270000007), s134b));
}
else
{
float3 s134c = {0, 0, 0};
if (scff)
{
(s134c = (lerp(scea, sce8, 0.5) * 0.819999993));
}
else
{
float3 s134d = {0, 0, 0};
if ((sceb > 0.5))
{
(s134d = sce7);
}
else
{
float s134e = {0};
if (scfc)
{
(s134e = 0.920000017);
}
else
{
(s134e = 1.0);
}
(s134d = (scea * s134e));
}
(s134c = s134d);
}
(s1349 = s134c);
}
(scf2 = s1349);
if (sd00)
{
float sd09 = f_intreccioTuta((sd03.x / 3.0999999), (sd04.x / 3.0999999));
(scf2 *= (1.0 + ((0.159999996 * sd09) * (1.0 - (sceb * 0.600000024)))));
(scec += ((0.000300000014 * sd09) * (1.0 - (sceb * 0.600000024))));
}
else
{
if (scff)
{
float2 sd0a = vec2_ctor(min((sd03.x - 10.0), ((sd01 - 10.0) - sd03.x)), min((scf1 - 9.0), (52.0 - scf1)));
float sd0b = smoothstep(-0.400000006, 0.600000024, min(sd0a.x, sd0a.y));
float3 sd0c = lerp(float3(0.600000024, 0.639999986, 0.680000007), float3(0.0299999993, 0.170000002, 0.419999987), step(38.0, scf1));
(sd0c = lerp(sd0c, float3(0.0500000007, 0.0500000007, 0.0500000007), ((step(0.5, frac((sd03.x / 4.30000019))) * step(scf1, 22.0)) * step(14.0, scf1))));
(scf2 = lerp(scf2, sd0c, sd0b));
(sced = lerp(sced, 0.159999996, sd0b));
(scef = (1.0 - sd0b));
(scec -= (0.000500000024 * sd0b));
if ((sd0b > 0.5))
{
return scf2;
}
}
}
float sd0d = abs((sd07 - 2.5999999));
float sd0e = abs((sd07 - 7.5999999));
float sd0f = min(sd0d, sd0e);
float s134f = {0};
if (sd08)
{
(s134f = scf1);
}
else
{
(s134f = sd03.x);
}
float s1350 = {0};
if (sd08)
{
(s1350 = sd04.x);
}
else
{
(s1350 = sd04.y);
}
float s1351 = {0};
if (sd08)
{
(s1351 = sd04.y);
}
else
{
(s1351 = sd04.x);
}
float3 sd10 = f_puntoTuta(sd0f, s134f, 3.5, s1350, s1351);
float s1352 = {0};
if (sd08)
{
(s1352 = sd04.x);
}
else
{
(s1352 = sd04.y);
}
float sd11 = s1352;
float sd12 = (1.0 - smoothstep(1.39999998, 4.0, sd11));
float sd13 = ((1.0 - smoothstep(0.449999988, (1.39999998 + (sd11 * 0.5)), sd0f)) * sd12);
float sd14 = (1.0 - smoothstep(0.0, 2.5999999, sd07));
(scf2 *= (((1.0 - (0.219999999 * sd13)) - (0.200000003 * sd14)) - (0.219999999 * sd10.z)));
(scf2 = lerp(scf2, min(float3(0.800000012, 0.800000012, 0.800000012), ((scf2 * 1.5) + float3(0.0450000018, 0.0500000007, 0.057))), sd10.x));
float sd15 = ((sd03.x + sd03.y) * 0.419999987);
float sd16 = f_intreccioTuta(sd15, fwidth(sd15));
(scf2 *= (1.0 + (0.0599999987 * sd16)));
(scec += (((((4.99999987e-05 * sd16) - (0.000199999995 * sd13)) + (0.000300000014 * sd10.y)) - (9.99999975e-05 * sd10.z)) + ((0.000199999995 * smoothstep(0.200000003, 1.60000002, sd07)) * (1.0 - smoothstep(2.0, 5.0, sd07)))));
(sced = ((0.810000002 + (0.0299999993 * sd16)) - (0.0799999982 * sd10.y)));
return scf2;
}
float3 f_telaVera(in float3 sd18)
{
(sd18 = max(sd18, float3(0.0, 0.0, 0.0)));
float sd19 = dot(sd18, float3(0.212599993, 0.715200007, 0.0722000003));
float sd1a = max(sd18.x, max(sd18.y, sd18.z));
(sd18 = lerp(vec3_ctor(sd19), sd18, (0.930000007 - (0.0700000003 * smoothstep(0.25, 0.899999976, sd1a)))));
float s1353 = {0};
if ((sd1a < 0.360000014))
{
(s1353 = sd1a);
}
else
{
(s1353 = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd1a - 0.360000014)) / 0.400000006))))));
}
float sd1b = s1353;
return (((sd18 * (sd1b / max(sd1a, 9.99999975e-05))) * 0.970000029) + float3(0.0209999997, 0.0215000007, 0.023));
}
void f_luceStoffa__sReflectedLight_0(inout _sReflectedLight_0 sd1d, in float3 sd1e, in float3 sd1f, in float sd20, in float sd21, in float sd22)
{
float sd23 = (1.0 - clamp(dot(sd1e, normalize(sd1f)), 0.0, 1.0));
float sd24 = ((sd23 * sd23) * (1.0 - (0.449999988 * sd23)));
float sd25 = (1.0 - smoothstep(0.620000005, 0.910000026, sd21));
float sd26 = lerp(1.0, (0.170000002 + (0.200000003 * sd25)), sd20);
(sd1d._udirectSpecular *= sd26);
(sd1d._uindirectSpecular *= sd26);
(sd1d._uindirectDiffuse *= (1.0 + ((sd20 * (0.0900000036 + (0.649999976 * sd22))) * sd24)));
}
float f_caso(in float2 seeb);
;
float f_onde(in float2 seee);
;
float4 f_cella_int(in int seca);
;
float2 f_filaCalzone(in float sd2e, in float sd2f, in float sd30)
{
float sd31 = (1.0 - smoothstep(0.800000012, 2.20000005, sd30));
float sd32 = abs(sd2e);
return vec2_ctor(((smoothstep((0.550000012 + (sd30 * 0.5)), 0.200000003, sd32) * step(0.340000004, frac((sd2f * 290.0)))) * sd31), (smoothstep((1.5 + sd30), 0.200000003, sd32) * (1.0 - smoothstep(2.0, 7.0, sd30))));
}
void f_cuciCalzone(inout float3 sd35, in float sd36, in float sd37, in float sd38, in float sd39)
{
if ((abs((sd36 - 4.4000001)) < abs((sd33.x - 4.4000001))))
{
(sd33 = vec4_ctor(sd36, sd37, sd38, sd39));
}
}
void f_cuciVera(inout float3 sd3b, in float sd3c, in float sd3d, in float sd3e, in float sd3f)
{
float3 sd40 = (1.0 - smoothstep(float3(0.800000012, 2.0, 2.5), float3(2.20000005, 7.0, 9.0), vec3_ctor(sd3e)));
float2 sd41 = abs((sd3c - float2(2.20000005, 6.5999999)));
float4 sd42 = vec2_ctor((0.550000012 + (sd3e * 0.5)), (1.5 + sd3e)).xxyy;
float4 sd43 = clamp(((vec4_ctor(sd41, sd41) - sd42) / (0.200000003 - sd42)), 0.0, 1.0);
(sd43 = ((sd43 * sd43) * (3.0 - (2.0 * sd43))));
(sd43.xy *= step(float2(0.340000004, 0.340000004), frac(((sd3d + float2(0.0, 0.00170000002)) * 290.0))));
float sd44 = (max(sd43.x, sd43.y) * sd40.x);
float sd45 = (max(sd43.z, sd43.w) * sd40.y);
float sd46 = (smoothstep((1.10000002 + sd3e), 0.100000001, abs(sd3c)) * sd40.z);
(sd3b *= ((1.0 - (0.400000006 * sd46)) - (0.129999995 * sd45)));
(sd3b = lerp(sd3b, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd3b * 1.5) + 0.0350000001)), (sd44 * 0.800000012)));
(sca2 += (((((0.000419999997 * smoothstep(-0.600000024, 0.600000024, sd3c)) * smoothstep(9.0, 7.0, sd3c)) - (0.000260000001 * sd45)) + (0.000199999995 * sd44)) * sd3f));
}
float3 f_taglioCalzone_int(in float3 sd48, in float3 sd49, in int sd4a, in float sd4b, inout float sd4c)
{
float3 sd4d = _uvRest;
float sd4e = sd4d.y;
float2 sd4f = vec2_ctor(((abs(sd4d.x) - 0.0879999995) - (0.0289999992 * clamp(((0.894999981 - sd4e) / 0.800000012), 0.0, 1.0))), (sd4d.z + 0.00400000019));
float sd50 = max(length(sd4f), 0.00999999978);
float sd51 = atan_emu(sd4f.x, sd4f.y);
float sd52 = abs(sd51);
float sd53 = ((sd51 - 1.62) * sd50);
float3 sd54 = lerp((sd48 * 0.419999987), float3(0.0140000004, 0.0170000009, 0.0240000002), 0.349999994);
float sd55 = dot(sd48, float3(0.300000012, 0.550000012, 0.150000006));
float3 s1354 = {0, 0, 0};
if ((sd55 < 0.0299999993))
{
(s1354 = ((sd48 * 1.89999998) + 0.0120000001));
}
else
{
(s1354 = (sd48 * 0.699999988));
}
float3 sd56 = s1354;
(sd4c = 1000.0);
if ((sd4a == 1))
{
float sd57 = (0.0299999993 + (0.0199999996 * smoothstep(0.300000012, 0.800000012, sd4e)));
float sd58 = (abs(sd53) - sd57);
(sd48 = lerp(sd48, sd49, smoothstep(sd4b, (-sd4b), sd58)));
(sd4c = sd58);
}
else
{
if ((sd4a == 2))
{
float sd59 = max((abs(((sd4e - 0.485000014) - (0.0199999996 * cos((sd51 * 2.0))))) - 0.135000005), ((sd52 - 1.01999998) * sd50));
(sd48 = lerp(sd48, sd54, (smoothstep(sd4b, (-sd4b), sd59) * 0.850000024)));
(sd4c = sd59);
}
else
{
if ((sd4a == 3))
{
float sd5a = (abs(((sd51 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd4e))) * sd50)) - 0.00419999985);
(sd48 = lerp(sd48, sd49, (smoothstep(sd4b, (-sd4b), sd5a) * step(sd4e, 0.800000012))));
float sd5b = ((sd51 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd4e))) * sd50);
(sd48 = lerp(sd48, sd54, ((smoothstep((-sd4b), sd4b, (sd5b - 0.00419999985)) * smoothstep(sd4b, (-sd4b), sd53)) * 0.800000012)));
}
else
{
if ((sd4a == 4))
{
float sd5c = (((sd4e - 0.439999998) - (0.0299999993 * sin(sd51))) - (0.0140000004 * cos(sd51)));
(sd48 = lerp(sd48, sd54, (smoothstep(sd4b, (-sd4b), sd5c) * 0.899999976)));
(sd48 = lerp(sd48, sd49, smoothstep(sd4b, (-sd4b), (abs((sd5c - 0.00899999961)) - 0.00449999981))));
(sd4c = sd5c);
}
else
{
if ((sd4a == 5))
{
float sd5d = (abs((abs((sd53 - 0.00600000005)) - 0.0130000003)) - 0.00620000018);
(sd48 = lerp(sd48, sd49, (smoothstep(sd4b, (-sd4b), sd5d) * smoothstep(0.189999998, 0.200000003, sd4e))));
(sd4c = sd5d);
}
else
{
if ((sd4a == 6))
{
float2 sd5e = (vec2_ctor(((sd51 * sd50) + (sd4d.x * 0.300000012)), sd4e) * 13.0);
(sd5e += (0.5 * vec2_ctor(f_onde((sd5e * 0.5)), f_onde(((sd5e * 0.5) + 7.0)))));
float2 sd5f = floor(sd5e);
float2 sd60 = frac(sd5e);
float s1355 = {0};
if ((f_caso(sd5f) > 0.5))
{
(s1355 = 1.0);
}
else
{
(s1355 = -1.0);
}
float s1356 = {0};
if ((f_caso(sd5f) > 0.5))
{
(s1356 = 0.0);
}
else
{
(s1356 = 1.0);
}
float sd61 = step(((sd60.x * s1355) + s1356), sd60.y);
float sd62 = f_caso((sd5f + (sd61 * 17.0)));
(sd48 = lerp(sd48, sd56, ((step(0.449999988, sd62) * 0.75) + (step(0.819999993, sd62) * 0.25))));
}
}
}
}
}
}
return sd48;
}
void f_calzoniNeve_int(inout float3 sd64, in float3 sd65, in float3 sd66, in int sd67, in float sd68, in float sd69, in float sd6a)
{
float3 sd6b = _uvRest;
float sd6c = abs(sd6b.x);
float sd6d = sd6b.y;
float sd6e = clamp(((0.894999981 - sd6d) / 0.800000012), 0.0, 1.0);
float2 sd6f = vec2_ctor(((sd6c - 0.0879999995) - (0.0289999992 * sd6e)), (sd6b.z + 0.00400000019));
float sd70 = max(length(sd6f), 0.00999999978);
float sd71 = atan_emu(sd6f.x, sd6f.y);
float sd72 = abs(sd71);
float sd73 = max(0.00039999999, (sd68 * 0.000600000028));
float sd74 = smoothstep(0.800000012, 0.74000001, sd6d);
float sd75 = ((sd71 - 1.62) * sd70);
float sd76 = ((sd71 + 1.62) * sd70);
float sd77 = smoothstep(1.35000002, 0.899999976, sd72);
float sd78 = smoothstep(1.75, 2.29999995, sd72);
float sd79 = {0};
(sd64 = f_taglioCalzone_int(sd64, sd66, sd67, sd73, sd79));
if ((sd69 < 0.00999999978))
{
return;
}
if ((sd67 != 5))
{
f_cuciCalzone(sd64, (sd75 * 1000.0), sd6d, sd68, sd69);
}
f_cuciCalzone(sd64, ((-sd76) * 1000.0), sd6d, sd68, (sd69 * sd74));
bool s1357 = (abs(sd79) < 0.0120000001);
if (s1357)
{
(s1357 = (sd67 != 5));
}
if (s1357)
{
float s1358 = {0};
if ((sd67 == 1))
{
(s1358 = sd6d);
}
else
{
(s1358 = (sd71 * sd70));
}
f_cuciCalzone(sd64, (sd79 * 1000.0), s1358, sd68, sd69);
}
if ((sd72 > 1.5))
{
f_cuciCalzone(sd64, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sd6c))) - sd6d) * 1000.0), sd6b.x, sd68, sd69);
}
float sd7a = ((((abs((sd6d - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sd6b.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s1359 = (sd6c < 0.061999999);
if (s1359)
{
(s1359 = (abs(sd7a) < 12.0));
}
if (s1359)
{
f_cuciCalzone(sd64, sd7a, (sd6b.z + sd6d), sd68, sd69);
}
{ for(int sd7b = {0}; (sd7b < 2); (sd7b++))
{
float s135a = {0};
if ((sd7b == 0))
{
(s135a = 1.0);
}
else
{
(s135a = -1.0);
}
float sd7c = s135a;
float sd7d = ((1.62 - sd72) / 0.720000029);
bool s135b = (sd7d < 0.0);
if ((!s135b))
{
(s135b = (sd7d > 1.0));
}
if (s135b)
{
continue;
}
float sd7e = ((((sd6d - 0.49000001) - (sd7c * (0.0520000011 - (0.0260000005 * sd7d)))) * 1000.0) * sd7c);
float sd7f = (1.0 - smoothstep(0.75, 1.0, sd7d));
float2 sd80 = f_filaCalzone((sd7e - 2.4000001), (sd72 * sd70), sd68);
float sd81 = ((smoothstep((1.20000005 + sd68), 0.100000001, abs(sd7e)) * sd7f) * (1.0 - smoothstep(2.5, 9.0, sd68)));
(sd64 *= (1.0 - (0.360000014 * sd81)));
(sd64 = lerp(sd64, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd64 * 1.5) + 0.0350000001)), ((sd80.x * sd7f) * 0.75)));
(sca2 += (((-0.00039999999 * sd81) + (((0.00109999999 * exp((((-sd7e) * sd7e) * 0.00600000005))) * sd7f) * step(0.0, (-sd7e)))) * sd69));
}
}
int s135c = {0};
if ((sd6b.x < 0.0))
{
(s135c = 195);
}
else
{
(s135c = 194);
}
float sd82 = smoothstep(0.25, 1.10000002, f_cella_int(s135c).w);
int s135d = {0};
if ((sd6b.x < 0.0))
{
(s135d = 213);
}
else
{
(s135d = 212);
}
float sd83 = smoothstep(0.349999994, 1.45000005, f_cella_int(s135d).w);
bool s135e = (sd6b.z < 0.0);
if (s135e)
{
(s135e = (sd6d > 0.680000007));
}
if (s135e)
{
if ((sd6c < 0.0120000001))
{
f_cuciCalzone(sd64, (sd6b.x * 1000.0), sd6d, sd68, sd69);
}
float sd84 = ((sd83 * exp((((-sd6c) * sd6c) / 0.000899999985))) * smoothstep(0.689999998, 0.74000001, sd6d));
(sd64 *= (1.0 - (0.0700000003 * sd84)));
(sc9f *= (1.0 - (0.100000001 * sd84)));
}
{
float sd85 = ((sd83 * exp((((-((sd6d - 0.639999986) + (0.100000001 * (sd6c - 0.100000001)))) * ((sd6d - 0.639999986) + (0.100000001 * (sd6c - 0.100000001)))) / 0.000150000007))) * smoothstep(2.0, 2.5999999, sd72));
(sd64 *= (1.0 - (0.0700000003 * sd85)));
}
float sd86 = f_onde(vec2_ctor(((sd71 * 2.0999999) + (sd6b.x * 9.0)), (sd6d * 9.0)));
float sd87 = (((sd6d + (0.0199999996 * sin(((sd71 * 1.70000005) + (sd86 * 4.0))))) + (0.0160000008 * sd86)) * 1.0);
float sd88 = (((pow((0.5 + (0.5 * sin(((sd87 * 104.0) + (sd86 * 2.5999999))))), 1.70000005) * smoothstep(0.215000004, 0.254999995, sd6d)) * smoothstep(0.38499999, 0.289999992, sd6d)) * smoothstep(0.25, 0.600000024, (f_onde(vec2_ctor(((sd71 * 1.29999995) + 3.0), (sd6d * 26.0))) + (0.25 * sd78))));
float sd89 = (((pow((0.5 + (0.5 * sin((((sd6d + (((0.100000001 * abs((sd71 - (3.1400001 * sign(sd71))))) * sd70) * sign((sd6d - 0.485000014)))) * 118.0) + (sd86 * 1.60000002))))), 1.79999995) * smoothstep(0.0850000009, 0.00999999978, abs((sd6d - 0.485000014)))) * sd78) * sd82);
float sd8a = ((((pow((0.5 + (0.5 * sin((((sd6d - (sd6c * 1.10000002)) * 92.0) + (sd86 * 2.20000005))))), 1.89999998) * smoothstep(0.644999981, 0.699999988, sd6d)) * smoothstep(0.800000012, 0.75, sd6d)) * sd77) * smoothstep(0.170000002, 0.100000001, sd6c));
float s14dc = (0.5 + (0.5 * sin(((atan_emu((sd6c - 0.0120000001), (sd6d - 0.689999998)) * 9.0) + (sd86 * 1.60000002)))));
float sd8b = (((((s14dc * s14dc) * smoothstep(1.89999998, 2.5, sd72)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sd6c, (sd6d - 0.699999988))))) * sd83) * 0.349999994);
float sd8c = ((((sd8b * 0.699999988) + (sd88 * 0.800000012)) + sd89) + (sd8a * 0.800000012));
float sd8d = (1.0 - smoothstep(4.0, 14.0, sd68));
(sca2 += ((sd8c * 0.00209999993) * sd69));
float s135f = {0};
if (((((sd88 + sd89) + sd8a) + sd8b) > 0.0199999996))
{
(s135f = 1.0);
}
else
{
(s135f = 0.0);
}
(sd64 *= (1.0 + (((0.109999999 * sd8c) - ((0.0549999997 * s135f) * smoothstep(0.300000012, 0.0, sd8c))) * sd8d)));
float sd8e = (max((exp(((-dot(vec2_ctor((sd71 * sd70), (sd6d - 0.5)), vec2_ctor((sd71 * sd70), (sd6d - 0.5)))) / 0.00319999992)) * step(sd72, 1.39999998)), ((exp((((-(sd6d - 0.74000001)) * (sd6d - 0.74000001)) / 0.00359999994)) * sd78) * 0.800000012)) * (0.400000006 + (0.600000024 * sd6a)));
(sd64 = lerp(sd64, ((sd64 * 1.17999995) + 0.00800000038), (sd8e * 0.550000012)));
(sc9d = clamp((sc9d - (0.0900000036 * sd8e)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sd90, in float3 sd91, in float3 sd92, in float3 sd93, in int sd94, in bool sd95, in float sd96, in float sd97, in float sd98, in float sd99, in float sd9a, in float sd9b, in float sd9c, in float sd9d, in float sd9e)
{
float3 sd9f = _uvRest;
float sda0 = dot(sd90, float3(0.300000012, 0.550000012, 0.150000006));
float3 s1360 = {0, 0, 0};
if ((sda0 < 0.0399999991))
{
(s1360 = ((sd90 * 1.89999998) + 0.0140000004));
}
else
{
(s1360 = (sd90 * 0.660000026));
}
float3 sda1 = s1360;
float sda2 = atan_emu(sd9f.x, (sd9f.z + 0.00999999978));
if ((sd94 == 0))
{
float2 s1361 = {0, 0};
if (sd95)
{
(s1361 = vec2_ctor((sd9f.z * 1.5), ((sd9f.y - abs(sd9f.x)) * 0.800000012)));
}
else
{
(s1361 = vec2_ctor((sda2 * 0.170000002), sd9f.y));
}
float2 sda3 = (s1361 * 11.0);
(sda3 += (0.600000024 * vec2_ctor(f_onde((sda3 * 0.600000024)), f_onde(((sda3 * 0.600000024) + 5.0)))));
float2 sda4 = floor(sda3);
float2 sda5 = frac(sda3);
bool sda6 = (f_caso(sda4) > 0.5);
float s1362 = {0};
if (sda6)
{
(s1362 = step(sda5.x, sda5.y));
}
else
{
(s1362 = (2.0 + step((1.0 - sda5.x), sda5.y)));
}
float sda7 = f_caso((sda4 + (s1362 * 17.0)));
(sd90 = lerp(sd90, sda1, (step(0.449999988, sda7) * 0.800000012)));
(sd90 = lerp(sd90, sd92, (step(0.860000014, sda7) * 0.899999976)));
}
if ((sd94 == 1))
{
{ for(int sda8 = {0}; (sda8 < 3); (sda8++))
{
float sda9 = ((sd96 + 0.075000003) + (0.0340000018 * float_ctor_int(sda8)));
float3 s1363 = {0, 0, 0};
if ((sda8 == 1))
{
(s1363 = sd93);
}
else
{
(s1363 = sd92);
}
(sd90 = lerp(sd90, s1363, smoothstep(sd9c, (-sd9c), (abs(sda9) - 0.0125000002))));
}
}
}
bool s1364 = (sd94 == 2);
if (s1364)
{
(s1364 = (!sd95));
}
if (s1364)
{
float sdaa = ((abs((frac((sda2 * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sdab = ((sd97 - 0.075000003) + sdaa);
(sd90 = lerp(sd90, sd91, ((smoothstep(sd9c, (-sd9c), (abs(sdab) - 0.0170000009)) * step(0.0, sd97)) * step(sd98, 0.0))));
(sd90 = lerp(sd90, sd93, ((smoothstep(sd9c, (-sd9c), (abs((sdab + 0.0399999991)) - 0.00700000022)) * step(0.0, sd97)) * step(sd98, 0.0))));
}
bool s1365 = (sd94 == 3);
if (s1365)
{
(s1365 = (!sd95));
}
if (s1365)
{
float sdac = ((f_onde(vec2_ctor(((sd9f.z * 13.0) + (sd9f.x * 9.0)), (sd9f.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sd9f.z * 31.0), (sd9f.y * 27.0))) * 0.300000012));
float sdad = frac((sdac * 9.0));
float sdae = max(fwidth((sdac * 9.0)), 0.0199999996);
(sd90 = lerp(sd90, lerp(sd90, sd93, 0.550000012), ((smoothstep((0.100000001 + sdae), 0.100000001, min(sdad, (1.0 - sdad))) * smoothstep(0.0, sd9c, sd9b)) * (1.0 - smoothstep(0.300000012, 0.899999976, sdae)))));
}
if ((sd94 == 5))
{
float s1366 = {0};
if (sd95)
{
(s1366 = (sd9f.y - abs(sd9f.x)));
}
else
{
(s1366 = (sd9f.y + (0.550000012 * abs(sd9f.x))));
}
float sdaf = frac((s1366 * 15.0));
float sdb0 = ((fwidth(sd9f.y) * 15.0) + 0.00999999978);
float sdb1 = (smoothstep((0.5 + sdb0), (0.5 - sdb0), sdaf) * smoothstep(0.0, sdb0, sdaf));
if (sd95)
{
(sd90 = lerp(sd90, sda1, (sdb1 * 0.550000012)));
}
else
{
(sd90 = lerp(sd90, sd92, ((sdb1 * step(0.0, sd97)) * step(sd98, 0.0))));
}
}
bool s1368 = (sd94 == 6);
if (s1368)
{
(s1368 = (!sd95));
}
bool s1367 = s1368;
if (s1367)
{
(s1367 = (sd96 < -0.0500000007));
}
if (s1367)
{
float2 sdb2 = (vec2_ctor(((sda2 * 0.155000001) + sd9f.y), ((sda2 * 0.155000001) - sd9f.y)) * 17.0);
float2 sdb3 = abs((frac(sdb2) - 0.5));
float sdb4 = (0.5 - max(sdb3.x, sdb3.y));
float sdb5 = max((sd9e * 0.0170000009), 0.0120000001);
float sdb6 = smoothstep((0.0500000007 + sdb5), 0.00999999978, sdb4);
(sd90 *= (1.0 - ((0.300000012 * sdb6) * (1.0 - smoothstep(0.0500000007, 0.200000003, sdb5)))));
(sca2 += ((0.00159999996 * smoothstep(0.0, 0.300000012, sdb4)) * sd9d));
}
}
void f_giaccaNeve_int(inout float3 sdb8, in float3 sdb9, in float3 sdba, in float3 sdbb, in int sdbc, in bool sdbd, in bool sdbe, in float sdbf, in float sdc0, in float sdc1, in float sdc2, in float sdc3)
{
bool sdc4 = (_uvUvp.y > 0.644999981);
float s1369 = {0};
if (sdc4)
{
(s1369 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s1369 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float sdc5 = s1369;
float sdc6 = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float sdc7 = (1.0 - abs(sdc6));
float sdc8 = (sdc7 * sdc7);
float sdc9 = abs(_uvRest.x);
float sdca = dot(vec3_ctor((sdc9 - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool sdcb = (sdbc > 6);
if (sdcb)
{
(sdbc -= 7);
}
bool s136a = (sdbc == 2);
if ((!s136a))
{
(s136a = (sdbc == 5));
}
bool sdcc = s136a;
float s136b = {0};
if (sdcc)
{
(s136b = ((sdc9 - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s136b = ((_uvRest.y - 1.38300002) + (0.419999987 * sdc9)));
}
float sdcd = s136b;
if ((!sdcc))
{
(sdcd += ((0.159999996 * smoothstep(-0.112000003, -0.0659999996, ((0.699999988 * (sdc9 - 0.209999993)) + (0.691999972 * (_uvRest.y - 1.42799997))))) * smoothstep(0.0350000001, 0.0850000009, sdca)));
}
float sdce = (min(sdcd, (0.136999995 - sdca)) * 1.45000005);
float s136c = {0};
if (sdc4)
{
(s136c = (0.870000005 - sdc5));
}
else
{
(s136c = (sdc5 - 0.0850000009));
}
float sdcf = s136c;
float sdd0 = max(0.000199999995, (fwidth(sdce) * 0.550000012));
float sdd1 = smoothstep((-sdd0), sdd0, sdce);
float sdd2 = (1.0 - smoothstep((-sdd0), sdd0, sdcf));
float sdd3 = min(abs(sdce), abs(sdcf));
float3 sdd4 = sdb9;
float sdd5 = (smoothstep((-sdd0), sdd0, (sdce + 0.0430000015)) - sdd1);
if ((sdbc >= 0))
{
float s136d = {0};
if (sdc4)
{
(s136d = sdce);
}
else
{
(s136d = ((sdc5 - 0.495000005) + (0.101999998 * sdc8)));
}
float sdd6 = s136d;
float s136e = {0};
if (sdc4)
{
(s136e = ((0.600000024 - sdc5) + (0.0659999996 * sdc6)));
}
else
{
(s136e = ((sdc5 - 0.660000026) + (0.129999995 * sdc8)));
}
float sdd7 = s136e;
float sdd8 = smoothstep((-sdd0), sdd0, sdd6);
float sdd9 = smoothstep((-sdd0), sdd0, sdd7);
float sdda = (((sdc7 - 0.600000024) + (0.140000001 * abs((sdc5 - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, sdc5)));
(sdda -= (0.899999976 * smoothstep(0.660000026, 0.800000012, sdc5)));
float sddb = smoothstep((-sdd0), sdd0, sdda);
if ((sdbc == 1))
{
(sdd4 = lerp(lerp(sdb9, sdbb, sdd5), sdba, sdd1));
}
if ((sdbc == 2))
{
float3 s136f = {0, 0, 0};
if (sdc4)
{
(s136f = sdb9);
}
else
{
(s136f = lerp(lerp(sdb9, sdba, sdd8), lerp(sdb9, sdbb, ((1.0 - sddb) * ((1.0 - sdd1) - sdd5))), sdd9));
}
(sdd4 = s136f);
}
if ((sdbc == 3))
{
float s1370 = {0};
if (sdc4)
{
(s1370 = sdd1);
}
else
{
(s1370 = max(sdd1, sddb));
}
(sdd4 = lerp(sdb9, sdba, s1370));
}
if ((sdbc == 4))
{
(sdd4 = lerp(sdba, sdb9, sdd9));
}
if ((sdbc == 5))
{
float3 s1371 = {0, 0, 0};
if (sdc4)
{
(s1371 = sdb9);
}
else
{
(s1371 = lerp(lerp(sdba, sdbb, sdd8), sdb9, sdd9));
}
(sdd4 = s1371);
}
if ((sdbc == 6))
{
(sdd4 = lerp(sdb9, sdbb, sdd5));
}
if (sdcb)
{
f_stampaNeve_int(sdd4, sdb9, sdba, sdbb, sdbc, sdc4, sdce, sdd6, sdd7, sdc7, sdc5, sdda, sdd0, sdc0, sdbf);
}
bool s1372 = (!sdc4);
if (s1372)
{
bool s1374 = (sdbc == 2);
if ((!s1374))
{
(s1374 = (sdbc == 4));
}
bool s1373 = s1374;
if ((!s1373))
{
(s1373 = (sdbc == 5));
}
(s1372 = s1373);
}
if (s1372)
{
float s1375 = {0};
if ((sdbc == 4))
{
(s1375 = abs(sdd7));
}
else
{
(s1375 = min(abs(sdd6), abs(sdd7)));
}
(sdd3 = min(sdd3, s1375));
}
bool s1376 = (sdbc == 1);
if ((!s1376))
{
(s1376 = (sdbc == 6));
}
if (s1376)
{
(sdd3 = min(sdd3, abs((sdce + 0.0430000015))));
}
float3 s1377 = {0, 0, 0};
bool s1378 = sdc4;
if (s1378)
{
bool s1379 = (sdbc == 1);
if ((!s1379))
{
(s1379 = (sdbc == 3));
}
(s1378 = s1379);
}
if (s1378)
{
(s1377 = sdba);
}
else
{
(s1377 = sdb9);
}
float3 sddc = s1377;
float3 s137a = {0, 0, 0};
bool s137b = (sdbc == 4);
if (s137b)
{
(s137b = (!sdc4));
}
if (s137b)
{
(s137a = sdba);
}
else
{
float s137c = {0};
if (sdc4)
{
(s137c = 0.5);
}
else
{
(s137c = 0.550000012);
}
(s137a = (sddc * s137c));
}
(sdd4 = lerp(sdd4, s137a, sdd2));
float s137d = {0};
if (sdc4)
{
(s137d = ((sdc5 - 0.564999998) + (0.108000003 * sdc6)));
}
else
{
(s137d = (sdda - 0.0939999968));
}
float sddd = s137d;
bool s137e = sdcb;
if (s137e)
{
(s137e = (sdbc == 1));
}
if (s137e)
{
(sddd = min(sddd, ((-sdce) - 0.200000003)));
}
float sdde = (smoothstep((-sdd0), sdd0, sddd) * (1.0 - sdd2));
float sddf = (1.0 - smoothstep((0.0130000003 - sdd0), (0.0130000003 + sdd0), abs((sddd + 0.0250000004))));
float3 sde0 = lerp((sdd4 * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s137f = {0, 0, 0};
if ((sdbc == 0))
{
(s137f = sdb9);
}
else
{
float3 s1380 = {0, 0, 0};
if ((sdbc == 3))
{
(s1380 = sdba);
}
else
{
(s1380 = sdbb);
}
(s137f = s1380);
}
float3 sde1 = s137f;
if (sdc4)
{
(sdd4 = lerp(sdd4, sde0, (sdde * 0.899999976)));
(sdd4 = lerp(sdd4, sde1, (sddf * 0.910000026)));
}
else
{
(sdd4 = lerp(sdd4, sde0, (sdde * 0.74000001)));
(sdd4 = lerp(sdd4, sde1, (((sddf * 0.620000005) * (1.0 - sdd1)) * (1.0 - sdd2))));
}
if (sdcc)
{
float sde2 = smoothstep((-sdd0), sdd0, (sdce + 0.0340000018));
float3 s1381 = {0, 0, 0};
if ((sdbc == 5))
{
(s1381 = sdbb);
}
else
{
(s1381 = sdb9);
}
(sdd4 = lerp(sdd4, lerp(s1381, sdba, sdd1), sde2));
(sdd3 = min(sdd3, abs((sdce + 0.0340000018))));
}
(sdd3 = min(sdd3, abs(sddd)));
(sdb8 = lerp(sdd4, sdb8, sdc3));
}
float s1382 = {0};
if (sdc4)
{
(s1382 = 570.0);
}
else
{
(s1382 = 745.0);
}
float sde3 = (sdd3 * s1382);
float s1383 = {0};
if (sdc4)
{
(s1383 = 840.0);
}
else
{
(s1383 = 1280.0);
}
float sde4 = (_uvUvp.x * s1383);
float sde5 = (1.0 - smoothstep(0.850000024, 2.0999999, sdbf));
float sde6 = (1.0 - smoothstep(0.349999994, (2.79999995 + (sdbf * 0.379999995)), sde3));
float sde7 = min(abs((sde3 - 3.0)), abs((sde3 - 7.5)));
float sde8 = (1.0 - smoothstep(0.280000001, 1.29999995, sde7));
float sde9 = ((sde8 * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((sde4 / 3.5999999)) - 0.5))))) * sde5);
float sdea = ((1.0 - smoothstep(2.0, 11.0, sdbf)) * (1.0 - sdc3));
float s1384 = {0};
if (sdc4)
{
(s1384 = 0.0);
}
else
{
(s1384 = (smoothstep(0.720000029, 0.954999983, sdc7) * (1.0 - smoothstep(0.639999986, 0.74000001, sdc5))));
}
float sdeb = max(sdd2, s1384);
float sdec = ((sdd2 * abs((frac((sde4 / 3.79999995)) - 0.5))) * sde5);
float sded = ((((0.000339999999 * sde9) - (0.000560000015 * sde6)) - ((0.000220000002 * sde8) * sde5)) + (0.000390000001 * sdec));
(sca2 += ((sded * sdea) * sdc0));
(sc9f *= (1.0 - ((0.25999999 * sde6) * sdea)));
(sdb8 *= ((1.0 - (0.0700000003 * sdeb)) - (sdea * (((0.25 * sde6) + ((0.119999997 * sde8) * sde5)) + (0.25 * sdec)))));
(sdb8 = lerp(sdb8, min(float3(0.839999974, 0.839999974, 0.839999974), ((sdb8 * 1.49000001) + 0.0460000001)), ((sde9 * 0.769999981) * sdea)));
float s1385 = {0};
if (sdbd)
{
(s1385 = 0.785000026);
}
else
{
float s1386 = {0};
if (sdbe)
{
(s1386 = 0.833999991);
}
else
{
(s1386 = 0.875999987);
}
(s1385 = s1386);
}
float sdee = s1385;
float sdef = lerp(0.5, sdc1, (1.0 - smoothstep(0.649999976, 3.0, sdbf)));
float sdf0 = ((sdc2 - 0.5) * (1.0 - smoothstep(3.0, 11.0, sdbf)));
(sc9d = clamp((((sdee + (0.0799999982 * sdeb)) + (0.0759999976 * (sdef - 0.5))) - (0.0820000023 * sdf0)), 0.649999976, 0.949999988));
float s1387 = {0};
if (sdbd)
{
(s1387 = 0.159999996);
}
else
{
float s1388 = {0};
if (sdbe)
{
(s1388 = 0.219999999);
}
else
{
(s1388 = 0.319999993);
}
(s1387 = s1388);
}
(sca0 = s1387);
float s1389 = {0};
if (sdbd)
{
(s1389 = 0.790000021);
}
else
{
(s1389 = 1.0);
}
(sc9c = s1389);
float s138a = {0};
if (sdbd)
{
(s138a = 0.135000005);
}
else
{
(s138a = 0.0820000023);
}
(sdb8 *= (1.0 + (s138a * sdf0)));
}
void f_bottoncino(inout float3 se18, in float2 se19, in float se1a, in float3 se1b, in float se1c)
{
float se1d = (length(se19) / se1a);
if ((se1d > 1.60000002))
{
return;
}
float se1e = max(fwidth(se1d), 0.0199999996);
float se1f = smoothstep((1.0 + se1e), (1.0 - se1e), se1d);
float2 se20 = ((abs(se19) / se1a) - 0.239999995);
(se18 = lerp((se18 * (1.0 - (0.300000012 * smoothstep(1.60000002, 1.0, se1d)))), ((se1b * (0.800000012 + (0.349999994 * smoothstep(0.620000005, 0.800000012, se1d)))) * (1.0 - (0.75 * smoothstep((0.159999996 + se1e), (0.159999996 - se1e), length(se20))))), se1f));
(sc9d = lerp(sc9d, 0.340000004, se1f));
(sc9c *= (1.0 - se1f));
(sca2 += ((0.00109999999 * smoothstep(1.04999995, 0.850000024, se1d)) * se1c));
}
void f_collettoGente(inout float3 se22, in bool se23, in float se24, in float se25)
{
if (se23)
{
float se26 = abs(_uvRest.x);
float se27 = sin(((_uvRest.x * 9000.0) + (_uvRest.y * 5200.0)));
(se22 = ((float3(0.360000014, 0.0199999996, 0.0340000018) * (0.860000014 + (0.200000003 * f_onde((_uvRest.xy * 190.0))))) * (1.0 - ((0.349999994 * smoothstep(0.0160000008, 0.00800000038, se26)) * step(0.00779999979, se26)))));
(sca2 += ((3.9999999e-05 * se27) * se25));
(sc9d = 0.460000008);
return;
}
float se28 = ((_uvUvp.y - 0.981999993) * 3333.30005);
if ((se28 < 14.0))
{
f_cuciCalzone(se22, se28, (_uvRest.x + _uvRest.z), se24, se25);
}
(se22 *= 1.03999996);
(sca2 += (((4.99999987e-05 * sin((((_uvRest.x + _uvRest.y) + _uvRest.z) * 7000.0))) * se25) * (1.0 - smoothstep(0.200000003, 0.600000024, se24))));
}
void f_camiciaGente_int(inout float3 se2a, in float3 se2b, in int se2c, in float se2d, in float se2e, in bool se2f)
{
float3 se30 = _uvRest;
float se31 = abs(se30.x);
float se32 = se30.y;
float se33 = max(0.00039999999, (se2d * 0.000600000028));
float se34 = ((((se31 - 0.209999993) * 0.694999993) - ((se32 - 1.42799997) * 0.703000009)) + (se30.z * 0.149000004));
bool se35 = (_uvUvp.y > 0.644999981);
bool s138b = (se30.z > 0.0);
if (s138b)
{
(s138b = (!se35));
}
bool se36 = s138b;
if ((se2c == 3))
{
if (se36)
{
float se37 = max(max(((se31 - 0.125) + ((0.100000001 * smoothstep(1.01999998, 1.13499999, se32)) * 0.550000012)), (se32 - 1.13499999)), (0.985000014 - se32));
if ((abs(se37) < 0.0140000004))
{
f_cuciCalzone(se2a, ((-se37) * 1000.0), (se32 + se30.x), se2d, se2e);
}
if ((se37 < 0.0))
{
(sca2 += (0.00120000006 * se2e));
}
float2 se38 = vec2_ctor((se30.x / 0.0135000004), (se32 - 1.245));
float se39 = floor(se38.x);
float se3a = (0.0120000001 + ((0.0850000009 * pow(f_caso(vec2_ctor(se39, 3.70000005)), 1.39999998)) * exp((((-se39) * se39) * 0.0120000001))));
float se3b = step(0.239999995, frac(((se32 - 1.245) * 110.0)));
float se3c = ((((step(abs((se39 + 0.5)), 8.0) * step(0.180000007, frac(se38.x))) * step(0.0, se38.y)) * step(se38.y, se3a)) * lerp(se3b, 0.75999999, smoothstep(2.0, 5.0, se2d)));
(se2a = lerp(se2a, lerp(se2b, float3(0.850000024, 0.850000024, 0.850000024), (0.550000012 * smoothstep(0.0, 0.0900000036, se38.y))), (se3c * 0.920000017)));
(sc9d = lerp(sc9d, 0.479999989, se3c));
float se3d = abs(((se31 - 0.0280000009) - ((0.00999999978 * sin(((se32 * 60.0) + (se30.x * 40.0)))) * 0.400000006)));
float se3e = ((smoothstep((0.0027999999 + se33), (0.0027999999 - se33), se3d) * step((1.33500004 + (0.0199999996 * step(0.0, se30.x))), se32)) * step(se32, 1.47000003));
(se2a = lerp(se2a, (float3(0.620000005, 0.620000005, 0.620000005) * (0.600000024 + (0.400000006 * step(0.5, frac((se32 * 260.0)))))), se3e));
(sca2 += ((0.00139999995 * se3e) * se2e));
}
return;
}
float3 se3f = se2a;
bool se40 = (se2c == 2);
float se41 = sin(((_uvUvp.x + _uvUvp.y) * 8000.0));
(sca2 += (((4.99999987e-05 * se41) * se2e) * (1.0 - smoothstep(0.200000003, 0.600000024, se2d))));
if (se36)
{
float se42 = smoothstep(4.0, 7.0, se2d);
float se43 = max((((1.39199996 + ((0.620000005 * abs((se31 - 0.0520000011))) * step(0.0520000011, se31))) + (1.25 * max(0.0, (0.0520000011 - se31)))) - se32), (0.00400000019 - se31));
float se44 = (smoothstep(se33, (-se33), se43) * se42);
if ((se44 < 0.5))
{
if ((abs((se31 - 0.0160000008)) < 0.00899999961))
{
f_cuciCalzone(se2a, (((0.0160000008 - se31) * 1000.0) + 2.0), se32, se2d, se2e);
}
(sca2 += ((0.000600000028 * smoothstep(0.0164999999, 0.0149999997, se31)) * se2e));
float se45 = ((se32 - 1.35500002) / 0.0780000016);
float se46 = floor((se45 + 0.5));
if ((se46 <= 0.0))
{
f_bottoncino(se2a, vec2_ctor(se30.x, ((se45 - se46) * 0.0780000016)), 0.0055999998, float3(0.74000001, 0.720000029, 0.660000026), se2e);
}
}
bool s138c = (!se40);
if (s138c)
{
(s138c = (!se2f));
}
if (s138c)
{
float2 se47 = vec2_ctor((se31 - 0.0879999995), (se32 - 1.26199996));
float se48 = max((abs(se47.x) - 0.0460000001), max((se47.y - 0.0520000011), ((-0.0520000011 - se47.y) + ((0.00999999978 * abs(se47.x)) / 0.0460000001))));
float se49 = (se32 - (1.29200006 - (0.0120000001 * (1.0 - (abs(se47.x) / 0.0460000001)))));
if ((abs(se48) < 0.0120000001))
{
f_cuciCalzone(se2a, ((-se48) * 1000.0), (se47.x + se47.y), se2d, se2e);
}
if ((se48 < 0.0))
{
(sca2 += (0.000699999975 * se2e));
if ((abs(se49) < 0.00999999978))
{
f_cuciCalzone(se2a, (se49 * 1000.0), se47.x, se2d, se2e);
}
f_bottoncino(se2a, (se47 - float2(0.0, 0.0370000005)), 0.00499999989, float3(0.74000001, 0.720000029, 0.660000026), se2e);
}
}
(se2a = lerp((se2a * (1.0 - (((0.419999987 * smoothstep(0.0130000003, 0.0, se43)) * (1.0 - se44)) * se42))), (se3f * 1.05999994), se44));
(sca2 += ((0.00159999996 * se44) * se2e));
}
else
{
bool s138d = (!se35);
if (s138d)
{
(s138d = (abs((se32 - 1.39199996)) < 0.0120000001));
}
if (s138d)
{
f_cuciCalzone(se2a, ((1.39199996 - se32) * 1000.0), se30.x, se2d, se2e);
}
}
if (se35)
{
if ((abs((se34 - 0.425000012)) < 0.0120000001))
{
f_cuciCalzone(se2a, ((se34 - 0.425000012) * 1000.0), se30.z, se2d, se2e);
}
if ((se34 > 0.425000012))
{
(sca2 += (0.000899999985 * se2e));
}
}
bool s138e = se40;
if (s138e)
{
(s138e = (!se35));
}
if (s138e)
{
float se4a = (se31 - max(0.0, ((se32 - 1.16499996) * 0.419999987)));
float se4b = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, se32)) - se31);
float s138f = {0};
if (se36)
{
(s138f = min((se4a + ((0.000500000024 * step(se32, 1.16499996)) * 40.0)), se4b));
}
else
{
(s138f = se4b);
}
float se4c = s138f;
float se4d = smoothstep((-se33), se33, se4c);
if ((se32 < 1.16499996))
{
(se4c = se4b);
(se4d = smoothstep((-se33), se33, se4c));
}
float se4e = (abs((frac(((se31 + se32) * 95.0)) - 0.5)) * 2.0);
float se4f = (1.0 - smoothstep(1.5, 4.0, se2d));
float s1390 = {0};
if (se36)
{
(s1390 = ((0.860000014 + (0.219999999 * lerp(0.5, se4e, se4f))) + (0.159999996 * f_onde((se30.xy * 300.0)))));
}
else
{
(s1390 = 0.720000029);
}
float3 se50 = (se2b * s1390);
(se2a = lerp((se2a * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se4c)) * (1.0 - se4d)))), se50, se4d));
float s1391 = {0};
if (se36)
{
(s1391 = ((9.99999975e-05 * se4e) * se4d));
}
else
{
(s1391 = 0.0);
}
(sca2 += (((0.00209999993 * se4d) + s1391) * se2e));
float s1392 = {0};
if (se36)
{
(s1392 = 0.899999976);
}
else
{
(s1392 = 0.5);
}
(sc9d = lerp(sc9d, s1392, se4d));
if ((se4d > 0.5))
{
if ((se4c < 0.0120000001))
{
f_cuciCalzone(se2a, (se4c * 1000.0), se32, se2d, se2e);
}
if (se36)
{
bool s1394 = (se32 < 1.16499996);
if (s1394)
{
(s1394 = (se30.x > -0.00400000019));
}
bool s1393 = s1394;
if (s1393)
{
(s1393 = (se30.x < 0.0120000001));
}
if (s1393)
{
f_cuciCalzone(se2a, ((se30.x - 0.00200000009) * -1000.0), se32, se2d, se2e);
}
float se51 = ((se32 - 1.13999999) / 0.0480000004);
float se52 = floor((se51 + 0.5));
if ((se52 <= 0.0))
{
f_bottoncino(se2a, vec2_ctor((se30.x + 0.00600000005), ((se51 - se52) * 0.0480000004)), 0.00680000009, float3(0.460000008, 0.400000006, 0.300000012), se2e);
}
float se53 = ((se32 - 1.07500005) - (0.159999996 * (se31 - 0.0900000036)));
float se54 = (abs((se31 - 0.0920000002)) - 0.0359999985);
float se55 = max(se54, (abs(se53) - 0.00650000013));
(se2a = lerp(se2a, ((se2b * 1.70000005) + 0.0120000001), smoothstep(se33, (-se33), se55)));
(se2a *= (1.0 - (0.5 * smoothstep((0.00219999999 + se33), 0.00079999998, abs(se55)))));
(sca2 += ((0.00079999998 * smoothstep(se33, (-se33), se55)) * se2e));
if ((se30.x > 0.0))
{
float2 se56 = (vec2_ctor((se31 - 0.0939999968), (se32 - 1.09599996)) / float2(0.0149999997, 0.0140000004));
float se57 = max(((abs(se56.x) - 1.0) + (0.349999994 * se56.y)), max((-se56.y), ((se56.y - 1.0) + (0.5 * abs(sin((se56.x * 5.0)))))));
(se2a = lerp(se2a, float3(0.720000029, 0.699999988, 0.660000026), smoothstep(0.0599999987, -0.0599999987, se57)));
}
}
else
{
float se58 = abs((se32 - 1.09500003));
(se2a = lerp(se2a, (se2b * 1.04999995), smoothstep((0.0130000003 + se33), (0.0130000003 - se33), se58)));
if ((abs((se58 - 0.0130000003)) < 0.00800000038))
{
f_cuciCalzone(se2a, ((0.0130000003 - se58) * 1000.0), se30.x, se2d, se2e);
}
float se59 = max((abs((se31 - 0.0)) - 0.0140000004), (abs(se58) - 0.0170000009));
(se2a = lerp(se2a, float3(0.400000006, 0.360000014, 0.280000001), smoothstep(se33, (-se33), (abs(se59) - 0.00219999999))));
}
}
if (se36)
{
float2 se5a = vec2_ctor(se31, (se32 - 1.39999998));
float se5b = max((se31 - 0.0500000007), ((abs(se5a.y) - 0.00700000022) - (0.300000012 * se31)));
float se5c = (smoothstep(se33, (-se33), se5b) * smoothstep(4.0, 7.0, se2d));
float3 se5d = (float3(0.300000012, 0.0219999999, 0.0350000001) * (0.75 + (0.5 * smoothstep(0.0, 0.0500000007, se31))));
(se2a = lerp(se2a, lerp(se5d, (se5d * 0.550000012), smoothstep(0.00899999961, 0.00600000005, se31)), se5c));
(sca2 += ((0.00319999992 * se5c) * se2e));
(sc9d = lerp(sc9d, 0.460000008, se5c));
}
}
}
void f_cuoioGente(inout float3 se5f, in float se60, in float se61)
{
float3 se62 = _uvRest;
float3 se63 = {0.5, 0.430000007, 0.25};
float se64 = abs(se62.x);
float se65 = se62.y;
float se66 = max(0.00039999999, (se60 * 0.000600000028));
float se67 = (se62.z + 0.00400000019);
if ((se62.z > 0.0))
{
float se69 = max((se64 - 0.0719999969), (0.845000029 - se65));
bool s1395 = (abs(se69) < 0.0120000001);
if (s1395)
{
(s1395 = (se65 < 0.964999974));
}
if (s1395)
{
f_cuciCalzone(se5f, (se69 * -1000.0), (se65 + se62.x), se60, se61);
}
bool s1396 = (se69 < 0.0);
if (s1396)
{
(s1396 = (se65 < 0.964999974));
}
if (s1396)
{
(sca2 += (0.00120000006 * se61));
}
f_bottoncino(se5f, vec2_ctor((se64 - 0.0599999987), (se65 - 0.948000014)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se61);
f_bottoncino(se5f, vec2_ctor((se64 - 0.0599999987), (se65 - 0.861999989)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se61);
{ for(int se6a = {0}; (se6a < 2); (se6a++))
{
float2 s1397 = {0, 0};
if ((se6a == 0))
{
(s1397 = vec2_ctor(se64, (se65 - 0.90200001)));
}
else
{
(s1397 = vec2_ctor((se64 - 0.108000003), (se65 - 0.800000012)));
}
float2 se6b = s1397;
float se6c = length(se6b);
float se6d = atan_emu(se6b.y, se6b.x);
float se6e = (se6c - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((se6d * 3.0)))))));
float se6f = (smoothstep(se66, (-se66), se6e) * (0.720000029 + ((0.280000001 * step(0.5, frac((se6c * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, se60)))));
float2 se70 = vec2_ctor((abs(se6b.x) - 0.0379999988), ((se6b.y + (0.100000001 * abs(se6b.x))) - 0.00400000019));
float se71 = min((abs(se70.y) - 0.00120000006), (length(vec2_ctor((mod_emu((se70.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(se70.y) - 0.00549999997))) - 0.00319999992));
(se6f = max(se6f, (smoothstep(se66, (-se66), max(se71, (abs(se70.x) - 0.0170000009))) * float_ctor((se6a == 0)))));
(se5f = lerp(se5f, se63, (se6f * 0.850000024)));
(se5f = lerp(se5f, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + se66), (0.00549999997 - se66), se6c)));
(sca2 += ((0.00079999998 * se6f) * se61));
}
}
}
if ((se64 > 0.100000001))
{
float se72 = abs(se67);
bool s1398 = (se72 < 0.0120000001);
if (s1398)
{
(s1398 = (se65 > 0.560000002));
}
if (s1398)
{
f_cuciCalzone(se5f, (se67 * 1000.0), se65, se60, se61);
}
float se73 = ((se65 - 0.5) / 0.0130000003);
float se74 = ((step(0.0, se73) * step(se73, 6.0)) * step(se72, 0.0109999999));
float se75 = abs((((abs((frac(se73) - 0.5)) * 2.0) * 0.0109999999) - se72));
(se5f = lerp(se5f, (se63 * 1.10000002), (se74 * smoothstep((0.00139999995 + se66), (0.00139999995 - se66), se75))));
(sca2 += (((0.00079999998 * se74) * smoothstep(0.00200000009, 0.00079999998, se75)) * se61));
}
float se76 = smoothstep(0.449999988, 0.800000012, f_onde(((se62.xy * 14.0) + (se62.z * 9.0))));
(sc9d = clamp((sc9d - (0.159999996 * se76)), 0.379999995, 0.949999988));
(se5f *= (0.930000007 + (0.159999996 * se76)));
}
float3 f_mimeticaGente(in float3 se78, in float3 se79)
{
float3 se7a = _uvRest;
float2 se7b = vec2_ctor(((atan_emu(se7a.x, (se7a.z + 0.00999999978)) * 0.170000002) + (se7a.x * 0.5)), se7a.y);
float se7c = (f_onde((se7b * 90.0)) * 0.100000001);
float se7d = (f_onde((se7b * float2(13.0, 19.0))) + se7c);
float se7e = (f_onde(((se7b * float2(17.0, 24.0)) + 31.0)) + se7c);
float se7f = (f_onde(((se7b * float2(24.0, 33.0)) + 73.0)) + se7c);
float3 se80 = se78;
(se80 = lerp(se80, ((se78 * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, se7e)));
(se80 = lerp(se80, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, se7d)));
return lerp(se80, (se79 * 0.449999988), smoothstep(0.75999999, 0.774999976, se7f));
}
void f_divisaGente_int(inout float3 se82, in int se83, in float se84, in float se85)
{
float3 se86 = _uvRest;
float3 se87 = {0.519999981, 0.550000012, 0.579999983};
float se88 = abs(se86.x);
float se89 = se86.y;
float se8a = max(0.00039999999, (se84 * 0.000600000028));
float se8b = ((((se88 - 0.209999993) * 0.694999993) - ((se89 - 1.42799997) * 0.703000009)) + (se86.z * 0.149000004));
float se8c = (1.0 - smoothstep(2.0, 6.0, se84));
bool se8d = (_uvUvp.y > 0.644999981);
if ((se83 == 0))
{
float se8e = max((abs((se8b - 0.335000008)) - 0.0520000011), (abs((se86.z + 0.0120000001)) - 0.075000003));
float se8f = max((abs(((se89 - 1.40499997) + (0.25 * (se88 - 0.100000001)))) - 0.0280000009), (abs((se88 - 0.104999997)) - 0.0500000007));
float s1399 = {0};
if (se8d)
{
(s1399 = (smoothstep(se8a, (-se8a), se8e) * step(se86.z, 0.0199999996)));
}
else
{
float s139a = {0};
if ((se86.z > 0.0))
{
(s139a = 0.0);
}
else
{
(s139a = smoothstep(se8a, (-se8a), se8f));
}
(s1399 = s139a);
}
float se90 = s1399;
float s139b = {0};
if (se8d)
{
(s139b = se8b);
}
else
{
(s139b = se89);
}
float se91 = s139b;
float se92 = (abs((frac((se91 * 72.0)) - 0.5)) * 2.0);
(se82 *= (1.0 - (((se90 * se8c) * 0.340000004) * smoothstep(0.720000029, 1.0, se92))));
(sca2 += (((se90 * 0.0013) * (1.0 - (se92 * se92))) * se85));
bool s139d = se8d;
if (s139d)
{
(s139d = (abs(se8e) < 0.00999999978));
}
bool s139c = s139d;
if (s139c)
{
(s139c = (se86.z < 0.0199999996));
}
if (s139c)
{
f_cuciCalzone(se82, ((-se8e) * 1000.0), se8b, se84, se85);
}
bool s139e = (!se8d);
if (s139e)
{
(s139e = (se86.z > 0.0));
}
if (s139e)
{
float se93 = max((abs(((se88 - 0.0460000001) - (0.300000012 * (se89 - 1.46200001)))) - 0.00949999969), (abs((se89 - 1.46200001)) - 0.0160000008));
float se94 = smoothstep(se8a, (-se8a), se93);
(se82 = lerp(se82, (se87 * (0.720000029 + ((0.400000006 * step(0.5, frac(((se89 + se88) * 420.0)))) * se8c))), se94));
(sc9e = lerp(sc9e, 0.5, se94));
(sc9d = lerp(sc9d, 0.349999994, se94));
(sca2 += ((0.00120000006 * se94) * se85));
float2 se95 = vec2_ctor((se86.x - 0.0879999995), (se89 - 1.31900001));
float se96 = max((abs(se95.x) - 0.0460000001), (abs(se95.y) - 0.00850000046));
float se97 = smoothstep(se8a, (-se8a), se96);
(se82 = lerp(se82, (se82 * 0.449999988), se97));
float se98 = (((step(0.300000012, frac((se95.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((se95.x * 150.0)), 2.0)))) * step(abs(se95.y), 0.00419999985)) * step(abs(se95.x), 0.0359999985));
(se82 = lerp(se82, float3(0.660000026, 0.660000026, 0.660000026), (((se97 * se98) * 0.800000012) * se8c)));
if ((abs(se96) < 0.00600000005))
{
f_cuciCalzone(se82, ((-se96) * 1000.0), (se95.x + se95.y), se84, se85);
}
}
}
else
{
float se99 = abs((se89 - 0.335000008));
float se9a = smoothstep((0.0135000004 + se8a), (0.0135000004 - se8a), se99);
(se82 = lerp(se82, (se87 * (0.860000014 + ((0.219999999 * step(0.5, frac((((se88 + se86.z) + se89) * 260.0)))) * se8c))), se9a));
(sc9d = lerp(sc9d, 0.360000014, se9a));
(sc9c *= (1.0 - se9a));
if ((abs((se99 - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(se82, ((0.0135000004 - se99) * 1000.0), (se86.x + se86.z), se84, se85);
}
}
}
float f_coperto(in float3 sea0, in float sea1)
{
float sea2 = abs(sea0.x);
float sea3 = (((sea2 - 0.209999993) * 0.694999993) - ((sea0.y - 1.42799997) * 0.703000009));
float sea4 = (((sea2 - 0.209999993) * 0.703000009) + ((sea0.y - 1.42799997) * 0.694999993));
bool s139f = (sea3 > 0.0149999997);
if (s139f)
{
(s139f = (sea4 > -0.115000002));
}
bool sea5 = s139f;
bool s13a0 = sea5;
if (s13a0)
{
(s13a0 = (sea0.x < 0.0));
}
if (s13a0)
{
return (sea3 - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, sea1))));
}
if (sea5)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, sea1)) - sea3) - 0.0199999996);
}
float sea6 = atan_emu(sea0.x, (-sea0.z));
float sea7 = max(0.100000001, length(sea0.xz));
float sea8 = smoothstep(0.860000014, 1.0, sea1);
float sea9 = ((sea0.y - 0.800000012) / 0.720000029);
float seaa = lerp(0.620000005, 0.0, smoothstep((sea9 - 0.100000001), (sea9 + 0.219999999), (sea8 * 1.25)));
float seab = (3.14159989 - seaa);
if ((sea6 < 0.0))
{
return ((sea6 + lerp(1.35000002, seab, smoothstep(0.200000003, 0.419999987, sea1))) * sea7);
}
return ((lerp(-0.400000006, seab, smoothstep(0.300000012, 0.839999974, sea1)) - sea6) * sea7);
}
void f_copreVia_int_int(in int sead, in int seae)
{
if ((_uvPortato > 0.5))
{
bool s13a1 = (_uvCopre.y < 0.999000013);
if (s13a1)
{
(s13a1 = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s13a1)
{
discard;
}
return;
}
bool s13a9 = (_uvCopre.y > 0.00999999978);
if (s13a9)
{
(s13a9 = (_uvCopre.w > 0.5));
}
bool s13a8 = s13a9;
if (s13a8)
{
(s13a8 = (seae != 8));
}
bool s13a7 = s13a8;
if (s13a7)
{
(s13a7 = (seae != 20));
}
bool s13a6 = s13a7;
if (s13a6)
{
(s13a6 = (seae != 6));
}
bool s13a5 = s13a6;
if (s13a5)
{
(s13a5 = (sead != 3));
}
bool s13a4 = s13a5;
if (s13a4)
{
(s13a4 = (sead != 12));
}
bool s13a3 = s13a4;
if (s13a3)
{
bool s13aa = (_uvChi.x > 24.5);
if (s13aa)
{
(s13aa = (_uvChi.x < 44.5));
}
(s13a3 = (!s13aa));
}
bool s13a2 = s13a3;
if (s13a2)
{
bool s13ab = (_uvChi.x > 44.5);
if (s13ab)
{
(s13ab = (_uvChi.x < 49.5));
}
(s13a2 = (!s13ab));
}
if (s13a2)
{
float seaf = abs(_uvRest.x);
float seb0 = (((seaf - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float seb1 = (((seaf - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s13ac = (seb0 > 0.0149999997);
if (s13ac)
{
(s13ac = (seb1 > -0.115000002));
}
bool seb2 = s13ac;
bool s13ae = {0};
if (seb2)
{
(s13ae = (seb0 < 0.460000008));
}
else
{
bool s13af = (_uvRest.y > 0.899999976);
if (s13af)
{
bool s13b0 = (_uvRest.y < 1.42499995);
if ((!s13b0))
{
bool s13b1 = (seaf > 0.104999997);
if (s13b1)
{
(s13b1 = (_uvRest.y < 1.52999997));
}
(s13b0 = s13b1);
}
(s13af = s13b0);
}
(s13ae = s13af);
}
bool s13ad = s13ae;
if (s13ad)
{
(s13ad = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s13ad)
{
discard;
}
}
bool s13b4 = (_uvEsce > (max(0.0, (0.699999988 - _uvCopre.x)) * 0.150000006));
if (s13b4)
{
(s13b4 = (_uvCopre.x > 0.449999988));
}
bool s13b3 = s13b4;
if (s13b3)
{
bool s13b5 = (seae == 20);
if ((!s13b5))
{
bool s13b6 = (_uvChi.x > 34.5);
if (s13b6)
{
(s13b6 = (_uvChi.x < 39.5));
}
(s13b5 = s13b6);
}
(s13b3 = s13b5);
}
bool s13b2 = s13b3;
if (s13b2)
{
(s13b2 = (_uvRest.y > 1.5));
}
if (s13b2)
{
discard;
}
bool s13ba = (_uvCopre.x > 0.819999993);
if (s13ba)
{
(s13ba = (seae == 20));
}
bool s13b9 = s13ba;
if (s13b9)
{
(s13b9 = (_uvChi.x < 9.5));
}
bool s13b8 = s13b9;
if (s13b8)
{
(s13b8 = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s13b7 = s13b8;
if (s13b7)
{
(s13b7 = (_uvRest.y > 1.39999998));
}
if (s13b7)
{
discard;
}
}
float f_rumore3(in float3 seb4)
{
float3 seb5 = floor(seb4);
float3 seb6 = (seb4 - seb5);
(seb6 = ((seb6 * seb6) * (3.0 - (2.0 * seb6))));
int3 seb7 = (ivec3_ctor(seb5) & 31);
float4 seb8 = lerp(gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((seb7.x + (seb7.z * 32)), (seb7.y + 1152)), 0), gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((seb7.x + (((seb7.z + 1) & 31) * 32)), (seb7.y + 1152)), 0), seb6.z);
float2 seb9 = lerp(seb8.xz, seb8.yw, seb6.x);
return lerp(seb9.x, seb9.y, seb6.y);
}
float f_cas3(in float3 sebb)
{
(sebb = frac((sebb * float3(0.103100002, 0.103, 0.0973000005))));
(sebb += dot(sebb, (sebb.yxz + 33.3300018)));
return frac(((sebb.x + sebb.y) * sebb.z));
}
float f_grumi(in float3 sebd)
{
return f_rumore3(sebd);
}
float f_fiocco(in float3 sebf, in float sec0)
{
float3 sec1 = floor(sebf);
float3 sec2 = (frac(sebf) - 0.5);
float sec3 = f_cas3((sec1 + 7.0));
float3 sec4 = ((vec3_ctor(f_cas3((sec1 + 11.0)), f_cas3((sec1 + 23.0)), f_cas3((sec1 + 37.0))) - 0.5) * 0.5);
float s13bb = {0};
if ((sec3 < sec0))
{
(s13bb = smoothstep((0.119999997 + ((0.25999999 * sec3) / max(sec0, 0.00999999978))), 0.0599999987, length((sec2 - sec4))));
}
else
{
(s13bb = 0.0);
}
return s13bb;
}
float f_versoPolso()
{
return smoothstep(0.0949999988, 0.0469999984, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))));
}
float4 f_tinta(in float sec7)
{
float4 sec8 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + sec7) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(sec8.xyz = pow(sec8.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return sec8;
}
float4 f_cella_int(in int seca)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(seca, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 secc)
{
float secd = (abs(secc.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - secc.y)) / 0.800000012)));
float sece = ((secc.y - (0.289999992 * secd)) + ((0.159999996 * secc.z) * sign(secc.x)));
float secf = ((secc.y - (0.439999998 * secd)) + (0.150000006 * secc.z));
float sed0 = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((sece - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((sece - 0.259000003))))));
float sed1 = smoothstep(-0.0599999987, 0.0799999982, secd);
return (((smoothstep(0.140000001, 0.180000007, secc.y) * sed0) + ((0.00219999999 * sed1) * (1.0 - smoothstep(0.0, 0.0820000023, abs((secf - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sed1))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((secc.y + (0.430000007 * secd)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 sed3)
{
float sed4 = abs(sed3.x);
float s13bc = {0};
if ((sed3.x < 0.0))
{
(s13bc = -1.0);
}
else
{
(s13bc = 1.0);
}
float sed5 = s13bc;
float sed6 = (f_storto((sed3 * 0.800000012)) + (0.349999994 * sed5));
float3 sed7 = (vec3_ctor(sed4, sed3.yz) - float3(0.209999993, 1.42799997, 0.0));
float sed8 = dot(sed7, float3(0.694999993, -0.703000009, 0.149000004));
float sed9 = smoothstep(0.165000007, 0.234999999, (sed4 - (max(0.0, (sed3.y - 1.39999998)) * 0.5)));
float s13bd = {0};
if ((sed3.z > 0.0))
{
(s13bd = 1.0);
}
else
{
(s13bd = -0.699999988);
}
float seda = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, sed3.y)) * smoothstep(1.24000001, 1.08000004, sed3.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, sed4)))) * f_cresta((((sed3.y + ((0.180000007 * sed4) * s13bd)) / 0.0719999969) + (0.449999988 * sed6))));
float sedb = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sed8)) * smoothstep(0.5, 0.439999998, sed8)) * f_cresta((((sed8 + (0.0299999993 * sin((atan_emu(sed7.z, (sed7.x + sed7.y)) + sed5)))) / 0.0659999996) + (0.400000006 * sed6))));
return lerp(seda, sedb, sed9);
}
float f_viva_int(in int sedd, in float sede)
{
int s13be = {0};
if ((_uvRest.x < 0.0))
{
(s13be = 1);
}
else
{
(s13be = 0);
}
int sedf = s13be;
float3 see0 = _uvRest;
bool see1 = (sedd == 3);
float see2 = abs(see0.x);
float see3 = {0.0};
int s13bf = {0};
if (see1)
{
(s13bf = 212);
}
else
{
(s13bf = 196);
}
float4 see4 = f_cella_int((s13bf + sedf));
int s13c0 = {0};
if (see1)
{
(s13c0 = 194);
}
else
{
(s13c0 = 192);
}
float4 see5 = f_cella_int((s13c0 + sedf));
bool s13c1 = see1;
if ((!s13c1))
{
(s13c1 = (see2 > 0.25));
}
if (s13c1)
{
int s13c2 = {0};
if (see1)
{
(s13c2 = 210);
}
else
{
(s13c2 = 208);
}
float s13c3 = {0};
if (see1)
{
(s13c3 = 0.0799999982);
}
else
{
(s13c3 = 0.0579999983);
}
float s13c4 = {0};
if (see1)
{
(s13c4 = 1.0);
}
else
{
(s13c4 = smoothstep(0.25, 0.289999992, see2));
}
(see3 = (f_pSnodo(see0, see5.xyz, normalize((see5.xyz - see4.xyz)), f_cella_int((s13c2 + sedf)).xyz, see5.w, s13c3, sede) * s13c4));
}
if (see1)
{
float s13c5 = {0};
bool s13c6 = (_uvChi.x > 24.5);
if (s13c6)
{
(s13c6 = (_uvChi.x < 29.5));
}
if (s13c6)
{
(s13c5 = f_pGamba_float4(see0, vec4_ctor(see5.xyz, (see5.w * (1.0 - (0.850000024 * smoothstep(10.0, 14.0, length(_uvViewPosition)))))), sede));
}
else
{
(s13c5 = 0.0);
}
(see3 += ((f_pAnca_float4(see0, see4, sede) * smoothstep(0.860000014, 0.800000012, see0.y)) + s13c5));
}
else
{
if ((see2 < 0.340000004))
{
(see3 += ((f_pSpalla_float4(see0, see4, sede) * smoothstep(0.340000004, 0.289999992, see2)) + (f_pVita_float4(see0, f_cella_int(214), sede) * smoothstep(0.239999995, 0.200000003, see2))));
}
}
return see3;
}
float4 f_grezza(in float see7)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((see7 + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 see9)
{
return pow(see9.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 seeb)
{
float3 seec = frac((vec3_ctor(seeb.xyx) * 0.103100002));
(seec += dot(seec, (seec.yzx + 33.3300018)));
return frac(((seec.x + seec.y) * seec.z));
}
float f_onde(in float2 seee)
{
float2 seef = floor(seee);
float2 sef0 = (seee - seef);
(sef0 = ((sef0 * sef0) * (3.0 - (2.0 * sef0))));
float4 sef1 = gl_texture2DFetch(_uscritte, ((ivec2_ctor(seef) & 511) + int2(0, 1536)), 0);
float2 sef2 = lerp(sef1.xz, sef1.yw, sef0.x);
return lerp(sef2.x, sef2.y, sef0.y);
}
float f_norve(in float2 sef4)
{
float2 sef5 = floor((abs((frac(sef4) - 0.5)) * 17.0));
float sef6 = (sef5.x + sef5.y);
float sef7 = (((step(sef6, 7.5) * step(0.5, abs((sef5.x - sef5.y)))) * step(1.5, abs((sef6 - 4.0)))) + step(sef6, 0.5));
return clamp((sef7 + (step(abs((sef6 - 8.0)), 0.400000006) * step(sef5.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int sef9, in float2 sefa, in float2 sefb, in float sefc)
{
float2 sefd = (((sefa - sefb) / vec2_ctor(sefc, (sefc * 0.125))) + 0.5);
float2 sefe = vec2_ctor(((sefd.x + float_ctor_int((sef9 % 2))) * 0.5), (1.0 - (((float_ctor_int((sef9 / 2)) + 1.0) - sefd.y) / 16.0)));
(sefe.y *= 0.5);
float2 seff = (float2(0.5, 0.03125) * (1.0 - _uuPassoStampa));
float2 sf00 = gl_texture2DGrad(_uscritte, sefe, (ddx(sefd) * seff), (ddy(sefd) * seff)).xy;
float2 s13c7 = {0, 0};
bool s13ca = (sefd.x < 0.0);
if ((!s13ca))
{
(s13ca = (sefd.x > 1.0));
}
bool s13c9 = s13ca;
if ((!s13c9))
{
(s13c9 = (sefd.y < 0.0299999993));
}
bool s13c8 = s13c9;
if ((!s13c8))
{
(s13c8 = (sefd.y > 0.970000029));
}
if (s13c8)
{
(s13c7 = float2(0.0, 0.0));
}
else
{
(s13c7 = sf00);
}
return s13c7;
}
float3 f_fibraCapelli(in float sf02, in float sf03, in float sf04, in float sf05, in float sf06, in float sf07)
{
float sf08 = (sf04 * 2.39996004);
float sf09 = sin((sf08 + (sf03 * (5.30000019 + (3.9000001 * sf06)))));
float sf0a = (((sf02 * sf07) * (1.60000002 + (frac((sf04 * 0.617999971)) * 0.600000024))) + (sf09 * 0.340000004));
float sf0b = fwidth(sf0a);
float sf0c = (sf05 * (1.0 - smoothstep(0.180000007, 0.639999986, sf0b)));
if ((sf0c < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sf0d = (1.0 - smoothstep(0.064000003, 0.239999995, sf0b));
float sf0e = ((sf0a * 6.28318501) + sf08);
float sf0f = sin(sf0e);
float sf10 = sin(((2.71000004 * sf0e) + (sf03 * 2.5999999)));
float sf11 = (((sf0f * 0.209999993) + ((sf0d * 0.104999997) * sf10)) * sf0c);
return vec3_ctor((1.0 + sf11), (sf0c * ((0.239999995 * cos(sf0e)) + ((sf0d * 0.0900000036) * sf10))), (sf0c * ((0.270000011 * sf09) + (0.159999996 * sf0f))));
}
float3 f_irideGente(in float3 sf13, in float3 sf14, in float2 sf15, in float sf16, in float sf17)
{
float2 sf18 = (sf15 - float2(0.262699991, 0.932200015));
float sf19 = length(sf18);
float sf1a = dot(sf13, float3(0.330000013, 0.330000013, 0.330000013));
float sf1b = (1.0 - smoothstep(1.70000005, 5.0, sf16));
float3 sf1c = (lerp(vec3_ctor(dot(sf14, float3(0.300000012, 0.550000012, 0.150000006))), sf14, 0.860000014) * ((sf1a * 3.0) + 0.0700000003));
float sf1d = max(length(fwidth(sf18)), 9.99999975e-05);
bool s13cb = (sf1b > 0.00999999978);
if (s13cb)
{
(s13cb = (sf19 < 0.0219999999));
}
if (s13cb)
{
float sf1e = (0.5 + (0.5 * clamp((sf18.y * 53.0), -1.0, 1.0)));
float sf1f = (1.0 - smoothstep(0.000449999992, 0.0027999999, sf1d));
float sf20 = atan_emu(sf18.y, (sf18.x + 9.99999997e-07));
float sf21 = ((sf20 * 41.0) + (2.0 * sin(((11.0 * sf20) + (sf19 * 360.0)))));
float sf22 = ((0.189999998 * sin(sf21)) + (0.109999999 * sin(((65.0 * sf20) + (sf19 * 437.0)))));
float sf23 = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sf19 - 0.0109999999) + (0.0013 * sin((sf20 * 14.0)))))));
(sf1c *= (1.0 + (sf1b * (((sf1e - 0.5) * 0.340000004) + (sf1f * (sf22 + (0.109999999 * sf23)))))));
}
float sf24 = smoothstep(0.0219999999, 0.0599999987, abs(sf18.x));
float3 sf25 = (sf13 * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sf24));
(sf13 = lerp(sf25, sf1c, (1.0 - smoothstep(0.0175000001, 0.0205000006, sf19))));
(sf13 = lerp(sf13, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sf19))));
(sf13 *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sf19) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sf19)))));
(sf13 *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sf18.y)) * lerp(1.0, 0.720000029, sf24)));
return (sf13 * (1.0 - ((0.270000011 * sf1b) * smoothstep(0.129999995, 0.5, sf17))));
}
void f_arcoGente(in float2 sf27, in float sf28, in float sf29, in float sf2a, inout float sf2b, inout float sf2c, inout float sf2d)
{
float2 sf2e = (vec2_ctor(abs((sf27.x - 0.5)), sf27.y) * 1024.0);
float sf2f = max(fwidth(sf2e.x), fwidth(sf2e.y));
bool s13cd = (sf2e.y < 192.0);
if ((!s13cd))
{
(s13cd = (sf2e.y > 338.0));
}
bool s13cc = s13cd;
if ((!s13cc))
{
(s13cc = (sf2e.x > 153.0));
}
if (s13cc)
{
return;
}
float sf30 = ((1.0 - smoothstep(1.39999998, 4.30000019, sf2a)) * (1.0 - smoothstep(1.20000005, 4.0, sf2f)));
if ((sf30 < 0.00100000005))
{
return;
}
float sf31 = (smoothstep(13.0, 38.0, sf2e.x) * (1.0 - smoothstep(95.0, 126.0, sf2e.x)));
float sf32 = (sf2e.x - 71.0);
float sf33 = ((sf2e.y - 253.0) - ((0.00600000005 * sf32) * sf32));
float sf34 = ((1.0 - smoothstep(2.0, 10.0, abs(sf33))) * sf31);
float sf35 = ((sf2e.y - 274.0) - ((0.00999999978 * sf32) * sf32));
float sf36 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sf35))) * sf31);
float sf37 = smoothstep(0.25, 4.0, abs(sf28));
float sf38 = (sf2e.x - 109.0);
float sf39 = (smoothstep(95.0, 114.0, sf2e.x) * (1.0 - smoothstep(119.0, 150.0, sf2e.x)));
float sf3a = (sf2e.y - 296.0);
float sf3b = (sf39 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sf3a - (0.439999998 * sf38))), abs(((sf3a + (0.239999995 * sf38)) + 5.0))))));
float sf3c = ((((1.0 - smoothstep(1.0, 4.0, abs(((sf2e.x - 10.0) - ((sf2e.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sf2e.y)) * (1.0 - smoothstep(247.0, 266.0, sf2e.y))) * smoothstep(0.100000001, 2.0, (-sf28)));
float sf3d = (((0.550000012 * sf36) + (sf3b * ((0.360000014 * sf29) + (0.639999986 * sf37)))) + (sf3c * 0.819999993));
(sf2b += (sf30 * ((0.000319999992 * sf34) - (0.000239999994 * sf3d))));
(sf2c += (sf30 * ((0.0759999976 * sf34) - (0.0340000018 * sf36))));
(sf2d *= (1.0 - ((0.0799999982 * sf30) * sf3d)));
}
float f_peli(in float2 sf40, in float sf41)
{
float2 sf42 = floor(sf40);
float2 sf43 = frac(sf40);
float sf44 = {0.0};
{ for(int sf45 = {-1}; (sf45 < 2); (sf45++))
{
{ for(int sf46 = {-1}; (sf46 < 1); (sf46++))
{
float2 sf47 = vec2_ctor(float_ctor_int(sf45), float_ctor_int(sf46));
float2 sf48 = (sf42 + sf47);
if ((f_caso((sf48 + 3.0)) > sf41))
{
continue;
}
float2 sf49 = ((sf43 - sf47) - vec2_ctor(f_caso(sf48), (f_caso((sf48 + 17.0)) * 0.600000024)));
float sf4a = sf49.y;
bool s13ce = (sf4a < 0.0);
if ((!s13ce))
{
(s13ce = ((sf4a > 1.10000002) + false));
}
if (s13ce)
{
continue;
}
float sf4b = ((f_caso((sf48 + 31.0)) - 0.5) * 0.899999976);
(sf44 = (max(sf44, smoothstep((0.100000001 * (1.14999998 - sf4a)), (0.0299999993 * (1.14999998 - sf4a)), abs((sf49.x - ((sf4b * sf4a) * sf4a))))) + 0.0));
}
}
}
}
return sf44;
}
float f_segmento(in float2 sf4d, in float2 sf4e, in float2 sf4f)
{
float2 sf50 = (sf4d - sf4e);
float2 sf51 = (sf4f - sf4e);
return length((sf50 - (sf51 * clamp((dot(sf50, sf51) / dot(sf51, sf51)), 0.0, 1.0))));
}
float3 f_grana(in float2 sf53)
{
float2 sf54 = ((sf53 * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sf55 = ddx(sf53);
float2 sf56 = ddy(sf53);
float2 sf57 = abs(((frac(sf54) * 2.0) - 1.0));
float3 sf58 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf57.x)), (0.0199999996 + (0.129999995 * sf57.y)), 0.0), (sf55 * float2(1.44000006, 1.20000005)), (sf56 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sf54 = ((sf53 * float2(2.0999999, 11.0)) + 0.370000005));
(sf57 = abs(((frac(sf54) * 2.0) - 1.0)));
float3 sf59 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf57.x)), (0.0199999996 + (0.129999995 * sf57.y)), 1.0), (sf55 * float2(3.79999995, 2.9000001)), (sf56 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sf58, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sf59, 0.550000012, 1.5), 0.419999987));
}
float f_rete_(in float2 sf5b)
{
float sf5c = f_onde((sf5b + vec2_ctor((_uora * 0.550000012), ((-_uora) * 0.319999993))));
float sf5d = f_onde((((sf5b * 1.37) + vec2_ctor(((-_uora) * 0.419999987), (_uora * 0.469999999))) + 9.0));
return pow(clamp((1.0 - (abs((sf5c - sf5d)) * 2.29999995)), 0.0, 1.0), 1.70000005);
}
void f_bagnata(inout float3 sf5f, in float sf60, in float2 sf61, in float sf62, in float sf63)
{
float4 sf64 = f_grezza(53.0);
bool s13cf = (sf64.y < 0.5);
if ((!s13cf))
{
(s13cf = (f_grezza(54.0).w < 0.5));
}
if (!s13cf)
{
float sf65 = (_uvAlt - (sf64.x * 2.0));
float sf66 = (1.0 - smoothstep(2.5, 6.0, sf60));
float sf67 = f_onde((sf61 * float2(46.0, 15.0)));
float sf68 = lerp(0.419999987, 1.0, (1.0 - smoothstep(0.0599999987, 0.419999987, (sf65 + ((sf67 - 0.5) * 0.219999999)))));
float3 s13d0 = {0, 0, 0};
if ((sf63 > 0.5))
{
(s13d0 = float3(0.620000005, 0.639999986, 0.670000017));
}
else
{
(s13d0 = float3(0.839999974, 0.769999981, 0.74000001));
}
(sf5f = lerp(sf5f, (sf5f * s13d0), sf68));
float s13d1 = {0};
if ((sf63 > 0.5))
{
(s13d1 = 0.360000014);
}
else
{
(s13d1 = 0.200000003);
}
(sc9d = lerp(sc9d, (s13d1 + (0.159999996 * f_onde((sf61 * 90.0)))), sf68));
if ((sf66 > 0.00999999978))
{
float sf69 = {0.0};
float sf6a = {0.0};
{ for(int sf6b = {0}; (sf6b < 2); (sf6b++))
{
float s13d2 = {0};
if ((sf6b == 0))
{
(s13d2 = 88.0);
}
else
{
(s13d2 = 185.0);
}
float sf6c = s13d2;
float3 sf6d = ((_uvRest * sf6c) + (float_ctor_int(sf6b) * 7.30000019));
float3 sf6e = floor(sf6d);
float3 sf6f = (frac(sf6d) - 0.5);
float2 sf70 = (sf6e.xy + (sf6e.z * float2(37.0, 17.0)));
(sf6f -= ((vec3_ctor(f_caso((sf70 + 3.0)), f_caso((sf70 + 7.0)), f_caso((sf70 + 13.0))) - 0.5) * 0.5));
float sf71 = (0.159999996 + (0.159999996 * f_caso((sf70 + 19.0))));
float s13d3 = {0};
if ((sf6b == 0))
{
(s13d3 = 0.550000012);
}
else
{
(s13d3 = 0.449999988);
}
float sf72 = step(s13d3, f_caso((sf70 + 31.0)));
float sf73 = (length(sf6f) / sf71);
float sf74 = (sf72 * sqrt(max(0.0, (1.0 - (sf73 * sf73)))));
float s13d4 = {0};
if ((sf6b == 0))
{
(s13d4 = 0.00109999999);
}
else
{
(s13d4 = 0.000500000024);
}
(sf69 += (sf74 * s13d4));
(sf6a += (((sf72 * smoothstep(1.35000002, 0.949999988, sf73)) * smoothstep(0.550000012, 1.0, sf73)) * 0.5));
}
}
{
float sf75 = floor((sf61.x * 34.0));
float sf76 = f_caso(vec2_ctor(sf75, 5.0));
float sf77 = ((((((sf61.x * 34.0) - sf75) - 0.5) - ((sf76 - 0.5) * 0.5)) + (0.159999996 * sin(((sf61.y * 34.0) + (sf76 * 40.0))))) + (0.0700000003 * sin(((sf61.y * 81.0) + (sf76 * 9.0)))));
float sf78 = frac(((((sf62 * sf61.y) * 1.70000005) - (_uora * (0.0350000001 + (0.0500000007 * sf76)))) + (sf76 * 7.0)));
float s13d5 = {0};
if ((sf62 < 0.0))
{
(s13d5 = (smoothstep(1.42999995, 1.35000002, _uvRest.y) + step(1.54999995, _uvRest.y)));
}
else
{
(s13d5 = smoothstep(0.0299999993, 0.100000001, sf61.y));
}
float sf79 = (step(0.419999987, sf76) * s13d5);
float sf7a = (1.0 - sf78);
float s14dd = (sf77 / 0.0850000009);
float s14de = ((sf7a - 0.0299999993) / 0.0160000008);
float sf7b = exp(((-(s14dd * s14dd)) - (s14de * s14de)));
float s14df = (sf77 / 0.0500000007);
float sf7c = ((exp((-(s14df * s14df))) * smoothstep(0.0199999996, 0.0500000007, sf7a)) * smoothstep(0.620000005, 0.0599999987, sf7a));
(sf69 += (sf79 * ((sf7b * 0.00139999995) + (sf7c * 0.000500000024))));
(sf6a += ((sf79 * sf7c) * 0.25));
}
(sca2 += (((sf69 * sf66) * lerp(1.0, 0.25, sf63)) * smoothstep(-0.00400000019, 0.00400000019, sf65)));
(sf5f *= (1.0 - (((0.219999999 * min(sf6a, 1.0)) * sf66) * (1.0 - sf63))));
}
float s14e0 = ((sf65 - 0.00300000003) / 0.00449999981);
float sf7d = exp((-(s14e0 * s14e0)));
(sf5f *= ((1.0 + (0.349999994 * sf7d)) - (0.280000001 * smoothstep(0.0, -0.0299999993, sf65))));
(sc9d = lerp(sc9d, 0.0799999982, sf7d));
float2 sf7e = ((_uvRest.xy * float2(62.0, 44.0)) + (_uvRest.z * 38.0));
float sf7f = f_rete_((sf7e + (1.60000002 * vec2_ctor(f_onde(((sf7e * 0.349999994) + (_uora * 0.300000012))), f_onde((((sf7e * 0.349999994) - (_uora * 0.25999999)) + 5.0))))));
(sf5f *= (1.0 + ((((0.25999999 * sf7f) * smoothstep(0.239999995, 0.0199999996, sf65)) * smoothstep(-0.00999999978, 0.0199999996, sf65)) * (1.0 - (0.600000024 * smoothstep(5.0, 16.0, sf60))))));
}
}
void f_stoffaBagno(inout float3 sf81, in float sf82)
{
float3 sf83 = _uvRest;
float sf84 = (_uvUvp.x * 0.0500000007);
float4 sf86 = f_grezza(50.0);
float3 sf87 = f_lin_float4(sf86);
float3 sf88 = f_lin_float4(f_grezza(51.0));
bool s13d6 = (sf83.y > 1.33500004);
if ((!s13d6))
{
bool s13d7 = (sf83.z < 0.0);
if (s13d7)
{
(s13d7 = (sf83.y > 1.26400006));
}
(s13d6 = s13d7);
}
bool sf89 = s13d6;
if (sf89)
{
(sf84 = min(sf84, 0.00300000003));
}
float s13d8 = {0};
if ((sf83.y < 1.10000002))
{
(s13d8 = (atan_emu(sf83.x, sf83.z) * 0.150000006));
}
else
{
(s13d8 = (atan_emu(sf83.x, sf83.z) * 0.135000005));
}
float sf8a = s13d8;
float sf8b = (sf83.y + (0.00109999999 * sin(((sf83.x * 60.0) + 1.0))));
float sf8c = (max(fwidth(sf8a), fwidth(sf8b)) * 1000.0);
float sf8d = ((abs((frac((sf8b / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sf8e = max(fwidth(sf8b), 0.000199999995);
float s13d9 = {0};
if (sf89)
{
(s13d9 = 0.0);
}
else
{
(s13d9 = 1.0);
}
float sf8f = ((smoothstep((-sf8e), sf8e, sf8d) * step(0.5, sf86.w)) * s13d9);
(sf81 = lerp(sf87, sf88, sf8f));
float sf90 = (1.0 - smoothstep(0.349999994, 1.10000002, sf8c));
float sf91 = ((sin(((sf8a * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sf92 = ((sin((((sf8b * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sf8a * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sf81 *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sf91)) + (0.0500000007 * sf92)), sf90));
(sca2 += (((sf91 * 9.99999975e-05) + (sf92 * 3.9999999e-05)) * sf90));
float sf93 = max(fwidth(sf84), 0.000119999997);
float s13da = {0};
if (sf89)
{
(s13da = 0.0);
}
else
{
(s13da = 1.0);
}
float sf94 = (smoothstep((0.00680000009 + sf93), (0.00680000009 - sf93), sf84) * s13da);
(sf81 = lerp(sf81, (sf87 * 0.939999998), sf94));
float s13db = {0};
if (sf89)
{
(s13db = 0.0);
}
else
{
(s13db = 1.0);
}
(sca2 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sf84)) * s13db));
float sf95 = (1.0 - smoothstep(0.000199999995, 0.000699999975, fwidth(sf84)));
float sf96 = (step(0.319999993, frac((((sf8a + sf8b) * 1000.0) / 2.5999999))) * sf95);
if ((!sf89))
{
float sf97 = smoothstep(0.000380000012, 0.000180000003, abs((sf84 - 0.00520000001)));
float sf98 = smoothstep(0.000380000012, 0.000180000003, abs((sf84 - 0.00359999994)));
(sf81 = lerp(sf81, min(float3(1.0, 1.0, 1.0), ((sf87 * 1.25) + 0.0299999993)), ((max(sf97, sf98) * sf96) * 0.800000012)));
(sca2 -= ((max(sf97, sf98) * 0.000159999996) * sf95));
(sf81 *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sf84 - 0.00700000022))))));
}
float s13dc = {0};
if (sf89)
{
(s13dc = 0.0);
}
else
{
(s13dc = 1.0);
}
float sf99 = (((f_onde(vec2_ctor((sf8a * 34.0), (sf8b * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sf84)) * s13dc);
(sca2 += (sf99 * 0.000699999975));
(sf81 *= (1.0 + (sf99 * 0.100000001)));
float4 sf9a = f_grezza(54.0);
(sc9d = lerp(0.620000005, 0.400000006, sf9a.x));
(sf81 *= (1.0 - (0.159999996 * sf9a.x)));
(sc9f = 1.0);
(sc9c = 1.0);
(sca0 = 0.119999997);
f_bagnata(sf81, sf82, vec2_ctor(sf8a, sf83.y), -1.0, 1.0);
}
void f_pelleNuda(inout float3 sf9c, in float sf9d)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sf9c, sf9d);
return;
}
float4 sf9e = f_grezza(54.0);
bool sf9f = (sf9e.w > 0.5);
float3 sfa0 = _uvRest;
float sfa1 = abs(sfa0.x);
float sfa2 = (1.0 - smoothstep(3.0, 7.0, sf9d));
float s13dd = {0};
if ((sfa0.x < 0.0))
{
(s13dd = -1.0);
}
else
{
(s13dd = 1.0);
}
float sfa3 = s13dd;
bool s13de = ((sfa1 - (max(0.0, (sfa0.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s13de)
{
(s13de = (sfa0.y > 0.949999988));
}
bool sfa4 = s13de;
float3 sfa5 = (vec3_ctor(sfa1, sfa0.y, sfa0.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sfa6 = (vec3_ctor(sfa1, sfa0.y, sfa0.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sfa7 = {0.720000029, -0.693000019, 0.0219999999};
float3 sfa8 = {0.633000016, -0.680000007, 0.370000005};
float sfa9 = min(0.28580001, dot(sfa5, sfa7));
float sfaa = max(0.0, dot(sfa6, sfa8));
float3 sfab = (sfa5 - (sfa7 * sfa9));
(sfa6 -= (sfa8 * sfaa));
if ((dot(sfa6, sfa6) < dot(sfab, sfab)))
{
(sfab = sfa6);
(sfa9 = (0.28580001 + sfaa));
}
float sfac = atan_emu(dot(sfab, float3(0.711000025, 0.703000009, 0.0)), sfab.z);
float2 s13df = {0, 0};
if (sfa4)
{
(s13df = vec2_ctor((sfac * 0.0450000018), sfa9));
}
else
{
float2 s13e0 = {0, 0};
if ((sfa0.y < 0.800000012))
{
(s13e0 = vec2_ctor((atan_emu((sfa1 - 0.100000001), sfa0.z) * 0.0599999987), sfa0.y));
}
else
{
(s13e0 = vec2_ctor((atan_emu(sfa0.x, sfa0.z) * 0.159999996), sfa0.y));
}
(s13df = s13e0);
}
float2 sfad = s13df;
float s13e1 = {0};
if (sfa4)
{
(s13e1 = smoothstep(0.547999978, 0.469999999, sfa9));
}
else
{
(s13e1 = 1.0);
}
float s13e2 = {0};
bool s13e3 = (sfa0.y > 1.39999998);
if (s13e3)
{
(s13e3 = (!sfa4));
}
if (s13e3)
{
(s13e2 = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sfa0.z)) * 0.340000004)) - sfa0.y)));
}
else
{
(s13e2 = 1.0);
}
float sfae = (s13e1 * s13e2);
float3 sfaf = sf9c;
float sfb0 = f_onde(((sfa0.xy * 21.0) + (sfa0.z * 17.0)));
float sfb1 = f_onde(((sfad * 260.0) + 3.0));
float sfb2 = (f_onde(((sfa0.xy * 95.0) + (sfa0.z * 60.0))) - 0.5);
(sf9c *= (1.0 + (sfb2 * float3(0.0500000007, 0.109999999, 0.109999999))));
(sf9c *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sfb0));
(sf9c *= (0.985000014 + (0.0299999993 * sfb1)));
float sfb3 = {0.0};
if (sfa4)
{
float s14e1 = (((sfa9 - 0.287999988) + (0.0199999996 * (sfb0 - 0.5))) / 0.0260000005);
(sfb3 = (((0.800000012 * exp((-(s14e1 * s14e1)))) * smoothstep(-0.200000003, -0.949999988, cos(sfac))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sfa9))));
}
else
{
if ((sfa0.y < 0.800000012))
{
float s14e2 = ((sfa0.y - 0.504999995) / 0.0299999993);
float s14e3 = ((sfa1 - 0.108999997) / 0.0299999993);
(sfb3 = ((0.600000024 * exp(((-(s14e2 * s14e2)) - (s14e3 * s14e3)))) * smoothstep(0.0199999996, 0.0599999987, sfa0.z)));
}
else
{
float s14e4 = ((sfa0.y - 1.44000006) / 0.0350000001);
(sfb3 = (((0.550000012 * exp((-(s14e4 * s14e4)))) * smoothstep(0.0, 0.0500000007, sfa0.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sfa1)) * smoothstep(1.39999998, 1.46000004, sfa0.y))));
}
}
(sf9c = lerp(sf9c, (sf9c * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sfb3 * sfae), 0.0, 1.0) * 0.550000012)));
{
float sfb4 = (smoothstep(0.170000002, 0.25, (sfa1 - (max(0.0, (sfa0.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sfa0.y));
float sfb5 = lerp(sfa0.x, (sfa3 * (sfa1 - 0.100000001)), smoothstep(0.879999995, 0.720000029, sfa0.y));
float sfb6 = smoothstep(0.349999994, 0.649999976, (abs(sfa0.z) / ((abs(sfa0.z) + (abs(sfb5) * 0.75)) + 9.99999975e-05)));
float sfb7 = dot(sfab, float3(0.711000025, 0.703000009, 0.0));
float sfb8 = smoothstep(0.349999994, 0.649999976, (abs(sfb7) / ((abs(sfb7) + abs(sfab.z)) + 9.99999975e-05)));
float3 sfb9 = {1.0, 1.0, 1.0};
if ((sfb4 < 0.995000005))
{
(sfb9 = lerp(f_grana(vec2_ctor(((sfa0.z * 1.01999998) + 3.0), sfa0.y)), f_grana(vec2_ctor(sfa0.x, sfa0.y)), sfb6));
}
if ((sfb4 > 0.00499999989))
{
(sfb9 = lerp(sfb9, lerp(f_grana(vec2_ctor((sfb7 + 1.70000005), sfa9)), f_grana(vec2_ctor((sfab.z + 0.600000024), sfa9)), sfb8), sfb4));
}
{
float3 sfba = cross(ddx(sfa0), ddy(sfa0));
float sfbb = (smoothstep(0.620000005, 0.860000014, (abs(sfba.y) / max(length(sfba), 9.99999972e-10))) * step(1.36000001, sfa0.y));
if ((sfbb > 0.00999999978))
{
(sfb9 = lerp(sfb9, f_grana(vec2_ctor((sfa0.x + 5.0), sfa0.z)), sfbb));
}
}
(sf9c *= lerp(float3(1.0, 1.0, 1.0), sfb9, sfae));
}
float s13e4 = {0};
if ((_uvCav > -5.0))
{
(s13e4 = _uvCav);
}
else
{
(s13e4 = 0.0);
}
float sfbc = (s13e4 * sfae);
(sc9f = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sfbc))));
(sf9c = lerp(sf9c, (sf9c * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sfbc) * 0.5)));
(sc9d = (0.560000002 + (0.0799999982 * sfb0)));
bool s13e7 = (!sfa4);
if (s13e7)
{
(s13e7 = (sfa0.y < 0.620000005));
}
bool s13e6 = s13e7;
if (s13e6)
{
(s13e6 = (sfa0.y > 0.400000006));
}
bool s13e5 = s13e6;
if (s13e5)
{
(s13e5 = (sfa0.z > 0.0));
}
if (s13e5)
{
float2 sfbd = vec2_ctor((sfa1 - 0.109499998), (sfa0.y - 0.507000029));
int s13e8 = {0};
if ((sfa0.x < 0.0))
{
(s13e8 = 195);
}
else
{
(s13e8 = 194);
}
float sfbe = (smoothstep(0.0120000001, 0.0450000018, sfa0.z) * (1.0 - (0.75 * smoothstep(0.300000012, 1.20000005, f_cella_int(s13e8).w))));
float sfbf = length((vec2_ctor(sfbd.x, (sfbd.y + ((3.0 * sfbd.x) * sfbd.x))) / vec2_ctor((0.0299999993 - (0.159999996 * max(0.0, (-sfbd.y)))), 0.0329999998)));
float sfc0 = smoothstep(1.25, 0.699999988, sfbf);
float s14e5 = ((sfbf - 1.27999997) / 0.300000012);
float sfc1 = (exp((-(s14e5 * s14e5))) * ((0.119999997 + (0.5 * smoothstep(0.00999999978, -0.0299999993, sfbd.y))) + (0.25 * smoothstep(0.200000003, 1.0, (abs(sfbd.x) / 0.0299999993)))));
float2 sfc2 = vec2_ctor(abs(sfbd.x), sfbd.y);
float s14e6 = length(((sfc2 - float2(0.0309999995, -0.00999999978)) / float2(0.0109999999, 0.0219999999)));
float s14e7 = length(((sfc2 - float2(0.0170000009, -0.0439999998)) / float2(0.00899999961, 0.0130000003)));
float sfc3 = (exp((-(s14e6 * s14e6))) + (0.800000012 * exp((-(s14e7 * s14e7)))));
float s14e8 = (((sfbd.y - 0.0399999991) + ((sfbd.x * sfbd.x) * 9.0)) / 0.00159999996);
float s14e9 = (((sfbd.y - 0.0500000007) + ((sfbd.x * sfbd.x) * 7.0)) / 0.00139999995);
float sfc4 = ((exp((-(s14e8 * s14e8))) + (0.699999988 * exp((-(s14e9 * s14e9))))) * smoothstep(0.0299999993, 0.00800000038, sfc2.x));
float sfc5 = (sfbe * clamp((((0.419999987 * sfc1) + (0.600000024 * sfc3)) + (0.219999999 * sfc4)), 0.0, 1.0));
(sf9c = lerp(sf9c, (sf9c * float3(0.74000001, 0.610000014, 0.569999993)), (sfc5 * 0.699999988)));
(sf9c *= (1.0 + ((0.0700000003 * sfbe) * sfc0)));
(sc9f *= (1.0 - (0.25 * sfc5)));
(sca2 += (sfbe * (((0.00219999999 * sfc0) - (0.00219999999 * sfc3)) - (0.00039999999 * sfc4))));
}
bool s13ea = (!sfa4);
if (s13ea)
{
(s13ea = (sfa0.y > 0.949999988));
}
bool s13e9 = s13ea;
if (s13e9)
{
(s13e9 = (sfa0.z > 0.0));
}
bool sfc6 = s13e9;
if (sfc6)
{
float2 sfc7 = vec2_ctor(sfa0.x, (sfa0.y - 1.06200004));
float sfc8 = length((sfc7 * float2(1.25, 0.800000012)));
float sfc9 = (smoothstep(0.00850000046, 0.00200000009, length(((sfc7 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sfc8));
(sca2 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sfc8)));
(sca2 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sfc8 - 0.0104999999)))) * step(1.06200004, sfa0.y)));
(sf9c *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sfc9 * 0.800000012)));
(sc9f *= (1.0 - (0.449999988 * sfc9)));
}
bool s13eb = (sfc6 && sf9f);
if (s13eb)
{
(s13eb = (sf9e.y < 0.5));
}
if (s13eb)
{
float sfca = length(vec2_ctor((sfa1 - 0.0979999974), (sfa0.y - 1.29299998)));
float sfcb = (sfca + (0.00159999996 * (f_onde((sfa0.xy * 900.0)) - 0.5)));
(sf9c = lerp(sf9c, (sf9c * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sfcb) * 0.800000012)));
(sca2 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sfca)));
}
if ((sfa2 > 0.00999999978))
{
float2 sfcc = (sfad * 1150.0);
float sfcd = (1.0 - smoothstep(0.349999994, 1.0, max(fwidth(sfcc.x), fwidth(sfcc.y))));
if ((sfcd > 0.00999999978))
{
float2 sfce = floor(sfcc);
float2 sfcf = ((frac(sfcc) - 0.5) - ((vec2_ctor(f_caso(sfce), f_caso((sfce + 5.0))) - 0.5) * 0.600000024));
float sfd0 = (smoothstep(0.360000014, 0.0500000007, length(sfcf)) * (0.300000012 + (0.699999988 * f_caso((sfce + 11.0)))));
(sca2 -= ((sfd0 * 4.99999987e-05) * sfcd));
(sf9c *= (1.0 - ((0.100000001 * sfd0) * sfcd)));
(sca2 += (((f_onde((sfad * 1900.0)) - 0.5) * 5.99999985e-05) * sfcd));
}
{
float2 sfd1 = (sfad * 62.0);
float2 sfd2 = floor(sfd1);
float2 sfd3 = ((frac(sfd1) - 0.5) - ((vec2_ctor(f_caso((sfd2 + 2.0)), f_caso((sfd2 + 8.0))) - 0.5) * 0.699999988));
float sfd4 = (step(0.930000007, f_caso((sfd2 + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sfd3) * (1.20000005 + f_caso((sfd2 + 4.0))))));
(sf9c = lerp(sf9c, (sf9c * float3(0.419999987, 0.300000012, 0.25999999)), (((sfd4 * sfa2) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, (fwidth(sfd1.x) * 4.0))))));
float2 sfd5 = (sfad * 210.0);
float2 sfd6 = floor(sfd5);
float2 sfd7 = ((frac(sfd5) - 0.5) - ((vec2_ctor(f_caso((sfd6 + 2.0)), f_caso((sfd6 + 8.0))) - 0.5) * 0.600000024));
float s13ec = {0};
bool s13ed = sfa4;
if ((!s13ed))
{
(s13ed = (sfa0.y > 1.29999995));
}
if (s13ed)
{
(s13ec = 1.0);
}
else
{
(s13ec = 0.200000003);
}
float sfd8 = (((step(0.800000012, f_caso((sfd6 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sfd7))) * smoothstep(0.5, 0.75, f_onde(((sfa0.xy * 13.0) + 4.0)))) * s13ec);
(sf9c = lerp(sf9c, (sf9c * float3(0.779999971, 0.600000024, 0.519999981)), ((sfd8 * sfa2) * 0.550000012)));
}
bool s13ee = sf9f;
if (s13ee)
{
(s13ee = (sf9e.z > 0.0199999996));
}
if (s13ee)
{
float sfd9 = {0.0};
float2 sfda = sfad;
if (sfa4)
{
(sfd9 = ((smoothstep(0.239999995, 0.360000014, sfa9) * (0.550000012 + (0.449999988 * cos((sfac - 0.800000012))))) * 0.800000012));
(sfda = vec2_ctor((sfad.x + (sfad.y * 0.349999994)), sfad.y));
}
else
{
if ((sfa0.y < 0.800000012))
{
(sfd9 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sfa0.y)));
(sfda = vec2_ctor(((sfad.x + (0.00999999978 * f_onde((sfa0.xy * 38.0)))) + ((sfad.y * 0.219999999) * sfa3)), ((-sfad.y) * 1.25)));
}
else
{
if ((sfa0.z > 0.0))
{
float s14ea = ((sfa0.y - 1.32500005) / 0.0500000007);
(sfd9 = (((exp((-(s14ea * s14ea))) * smoothstep(0.135000005, 0.0299999993, sfa1)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sfa1)) * smoothstep(1.24000001, 1.14999998, sfa0.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sfa1)) * smoothstep(1.05999994, 0.99000001, sfa0.y))));
(sfda = vec2_ctor(((sfad.x * 1.0) + ((sfa3 * (sfa0.y - 1.33000004)) * 0.5)), (-sfa0.y)));
}
}
}
(sfd9 *= sf9e.z);
float2 sfdb = (sfda * float2(560.0, 105.0));
float sfdc = (1.0 - smoothstep(0.219999999, 0.649999976, fwidth(sfdb.x)));
float sfdd = max(f_peli(sfdb, (sfd9 * 0.850000024)), f_peli(((sfdb * 1.23000002) + 40.0), (sfd9 * 0.600000024)));
float3 sfde = (f_tinta(5.0).xyz * 0.550000012);
float s13ef = {0};
if ((sfa0.y < 0.800000012))
{
(s13ef = 0.400000006);
}
else
{
(s13ef = 0.519999981);
}
(sf9c = lerp(sf9c, sfde, (((sfdd * s13ef) * sfdc) * sfa2)));
(sf9c = lerp(sf9c, lerp(sfde, sf9c, 0.550000012), ((sfd9 * 0.159999996) * smoothstep(1.39999998, 3.0, sf9d))));
(sca2 += ((sfdd * 9.99999975e-05) * sfdc));
(sc9d += ((0.100000001 * sfdd) * sfdc));
}
}
if (sfa4)
{
(sf9c = lerp(sfaf, sf9c, sfae));
(sc9d = lerp(0.550000012, sc9d, sfae));
(sc9f = lerp(1.0, sc9f, sfae));
(sca2 *= sfae);
}
bool s13f1 = sf9f;
if (s13f1)
{
(s13f1 = (sf9e.y > 0.5));
}
bool s13f0 = s13f1;
if (s13f0)
{
(s13f0 = (!sfa4));
}
if (s13f0)
{
float sfdf = {1.0};
float sfe0 = smoothstep(-0.0299999993, 0.0299999993, sfa0.z);
float2 sfe1 = vec2_ctor(sfa1, sfa0.y);
if ((sfa0.z > 0.0))
{
float sfe2 = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sfa1))) - sfa0.y), (sfa0.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sfa1))) - (0.419999987 * max(0.0, (sfa1 - 0.109999999)))))), -1.0);
(sfdf = lerp(max((1.22599995 - sfa0.y), (sfa0.y - 1.26199996)), sfe2, ((sfe0 * 2.0) - 1.0)));
}
else
{
(sfdf = max((1.22599995 - sfa0.y), (sfa0.y - 1.26199996)));
}
bool s13f2 = (sfa0.y > 1.25999999);
if (s13f2)
{
(s13f2 = (_uvCav < -5.0));
}
if (s13f2)
{
float2 s13f3 = {0, 0};
if ((sfa0.z > 0.0))
{
(s13f3 = float2(0.0979999974, 1.32500005));
}
else
{
(s13f3 = float2(0.100000001, 1.26199996));
}
(sfdf = min(sfdf, (f_segmento(sfe1, s13f3, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sfe0 = smoothstep(-0.075000003, 0.075000003, sfa0.z));
float sfe3 = max(((sfa0.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sfa1))), ((lerp(0.791000009, 0.799000025, sfe0) + (lerp(0.620000005, 0.720000029, sfe0) * max(0.0, (sfa1 - 0.0299999993)))) - sfa0.y));
(sfdf = min(sfdf, sfe3));
if ((_uvCav > -5.0))
{
(sf9c *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sfdf))));
(sfdf += 0.00700000022);
}
float sfe4 = max(fwidth(sfdf), 0.000250000012);
float sfe5 = smoothstep(sfe4, (-sfe4), sfdf);
float4 sfe6 = f_grezza(50.0);
float3 sfe7 = f_lin_float4(sfe6);
float3 sfe8 = f_lin_float4(f_grezza(51.0));
float3 sfe9 = lerp(sfe7, sfe8, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sfa0.x + sfa0.y) * 138.0)) * 0.5)) * step(0.5, sfe6.w)));
float sfea = (1.0 - smoothstep(0.300000012, 1.20000005, (fwidth(sfad.x) * 1000.0)));
float sfeb = ((sin((sfad.x * 5200.0)) * 0.5) + 0.5);
(sfe9 *= (0.899999976 + ((0.100000001 * sfeb) * sfea)));
float sfec = smoothstep(-0.00499999989, -0.00419999985, sfdf);
float sfed = (smoothstep(0.000600000028, 0.000199999995, abs((sfdf + 0.0046000001))) * step(0.300000012, frac(((sfad.x + sfad.y) * 330.0))));
(sfe9 = lerp(sfe9, (sfe7 * 0.860000014), sfec));
(sfe9 *= (1.0 - ((0.300000012 * sfed) * sfea)));
(sf9c *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sfdf)) * (1.0 - sfe5))));
(sf9c = lerp(sf9c, sfe9, sfe5));
(sc9d = lerp(sc9d, 0.550000012, sfe5));
(sca2 = lerp(sca2, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sfdf)) + (0.00039999999 * sfec)) - ((0.000300000014 * sfed) * sfea)) + ((5.99999985e-05 * sfeb) * sfea)), sfe5));
}
bool s13f4 = sf9f;
if (s13f4)
{
(s13f4 = (sf9e.x > 0.0199999996));
}
if (s13f4)
{
(sc9d -= ((0.129999995 * sf9e.x) * smoothstep(0.349999994, 0.75, f_onde(((sfa0.xy * 34.0) + (sfa0.z * 23.0))))));
float2 sfee = (sfad * float2(170.0, 140.0));
float2 sfef = floor(sfee);
float2 sff0 = ((frac(sfee) - 0.5) - ((vec2_ctor(f_caso((sfef + 6.0)), f_caso((sfef + 9.0))) - 0.5) * 0.5));
float sff1 = step(0.930000007, f_caso((sfef + 13.0)));
float sff2 = length((sff0 * float2(1.14999998, 0.850000024)));
float sff3 = (0.100000001 + (0.200000003 * f_caso((sfef + 27.0))));
float sff4 = (((sff1 * smoothstep(sff3, (sff3 * 0.600000024), sff2)) * sfa2) * (1.0 - smoothstep(0.200000003, 0.699999988, fwidth(sfee.x))));
(sc9d = lerp(sc9d, 0.140000001, sff4));
}
if (sf9f)
{
float s13f5 = {0};
if (sfa4)
{
(s13f5 = 1.0);
}
else
{
(s13f5 = -1.0);
}
f_bagnata(sf9c, sf9d, sfad, s13f5, 0.0);
}
}
void f_elastico(inout float3 sff6)
{
float sff7 = _uvRest.y;
float sff8 = atan_emu(_uvRest.x, _uvRest.z);
float sff9 = max(fwidth(sff7), (fwidth(sff8) * 0.150000006));
float sffa = (1.0 - smoothstep(0.000600000028, 0.00219999999, sff9));
float sffb = smoothstep(0.952000022, 0.953499973, sff7);
float sffc = ((sin(((sff8 * 95.0) + (1.5 * sin((sff8 * 23.0))))) * 0.5) + 0.5);
(sff6 *= (1.0 - (((0.159999996 * sffb) * sffc) * sffa)));
(sca2 += (((sffb * sffc) * 0.000899999985) * sffa));
float sffd = max(smoothstep(0.000699999975, 0.000300000014, abs((sff7 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((sff7 - 0.967999995))));
(sffd = (max(sffd, smoothstep(0.000699999975, 0.000300000014, abs((sff7 - 0.633000016)))) * step(0.349999994, frac((sff8 * 62.0)))));
(sff6 = lerp(sff6, ((sff6 * 1.70000005) + 0.0599999987), ((sffd * sffa) * 0.600000024)));
(sca2 -= ((sffd * 0.000199999995) * sffa));
(sff6 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((sff7 - 0.951499999)))) * sffa)));
if ((_uvRest.z > 0.0))
{
float sffe = _uvRest.x;
float sfff = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((sffe * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((sffe * 260.0)))))));
(sfff = min(sfff, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(sfff = min(sfff, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float s1000 = max(fwidth(sfff), 0.000199999995);
float s1001 = smoothstep((0.00209999993 + s1000), (0.00209999993 - s1000), sfff);
(sff6 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, sfff)) * (1.0 - s1001))));
(sff6 = lerp(sff6, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((sff7 + sffe) * 2600.0))) * sffa))), s1001));
(sca2 = lerp(sca2, (0.00109999999 * sqrt(max(0.0, (1.0 - ((sfff * sfff) / 4.80000017e-06))))), s1001));
}
}
float f_dirndl(inout float3 s1003, in float3 s1004, in float3 s1005, in float s1006)
{
float3 s1007 = _uvRest;
float s1008 = abs(s1007.x);
float s1009 = (abs(atan_emu(s1007.x, (s1007.z + 0.00499999989))) / 1.57079995);
float s100a = step(0.0, s1007.z);
float s100b = s1007.y;
float s100c = {0.0};
if ((s1007.z < 0.0))
{
(s1009 = (2.0 - s1009));
}
float s100d = max(fwidth(s100b), max(fwidth(s1008), 0.000199999995));
float s100e = (1.0 - smoothstep(0.00039999999, 0.00159999996, s100d));
float s14eb = (s1009 / 0.340000004);
float s100f = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s14eb * s14eb))))));
float s1010 = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, s100b)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, s100b)));
float s13f6 = {0};
if ((s100b > 1.01999998))
{
(s13f6 = max((s100b - s100f), (s1008 - s1010)));
}
else
{
(s13f6 = -1.0);
}
float s1011 = s13f6;
float s1012 = smoothstep((-s100d), s100d, s1011);
(s1003 = lerp(s1003, s1005, s1012));
float s1013 = smoothstep((0.00340000005 + s100d), (0.00340000005 - s100d), abs((s1011 + 0.00340000005)));
(s1003 = lerp(s1003, (s1004 * 0.920000017), s1013));
(s100c += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((s1011 + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, s1011)) * s1012)));
(s1003 *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, s1011)) * s1012) * (1.0 - s1013))));
float s1014 = (smoothstep(0.00449999981, 0.0, abs((s1011 - 0.0120000001))) * s1012);
(s100c += ((((s1014 * 0.00079999998) * (0.5 + (0.5 * sin((s1007.x * 900.0))))) * s100e) * step(s1008, (s1010 - 0.0120000001))));
float s1015 = (((1.0 - s1012) * (1.0 - s1013)) * step(1.03600001, s100b));
if ((s1015 > 0.0))
{
float s1016 = (s1008 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, s100b))));
(s100c -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(s1016))) * s1015));
(s1003 *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(s1016))) * s1015) * (0.400000006 + (0.600000024 * s100e)))));
bool s13f7 = (s100a > 0.5);
if (s13f7)
{
(s13f7 = (s1008 < 0.0500000007));
}
if (s13f7)
{
float s1017 = smoothstep((0.0205000006 + s100d), (0.0205000006 - s100d), s1008);
(s1003 = lerp(s1003, (s1003 * 0.620000005), (s1017 * s1015)));
float s1018 = smoothstep((0.00240000011 + s100d), (0.00240000011 - s100d), abs((s1008 - 0.0225000009)));
(s1003 = lerp(s1003, (s1004 * 0.920000017), (s1018 * s1015)));
(s100c += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((s1008 - 0.0225000009)))) * s1015));
float s1019 = ((s100b - 1.05200005) / 0.0344999991);
float s101b = frac(s1019);
float s101c = (step(0.0, s1019) * step(s1019, 6.0));
if ((s101c > 0.5))
{
float s101d = abs((s1007.x - lerp(-0.0270000007, 0.0270000007, s101b)));
float s101e = abs((s1007.x - lerp(0.0270000007, -0.0270000007, s101b)));
float s101f = (min(s101d, s101e) * 0.819999993);
float s1020 = (smoothstep((0.00170000002 + s100d), (0.00170000002 - s100d), s101f) * step(s1008, 0.0270000007));
float s13f8 = {0};
if ((s101d < s101e))
{
(s13f8 = s1007.x);
}
else
{
(s13f8 = (-s1007.x));
}
float s1021 = (0.800000012 + ((0.280000001 * sin(((s1007.y + s13f8) * 3400.0))) * s100e));
(s1003 *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, s101f)) * (1.0 - s1020)) * step(s1008, 0.0280000009))));
(s1003 = lerp(s1003, (((s1004 * 1.25) * s1021) + 0.0199999996), s1020));
(s100c += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((s101f * s101f) / 2.90000003e-06))))) * s1020));
}
float s1022 = length(vec2_ctor((s1008 - 0.0274999999), ((s101b - step(0.5, s101b)) * 0.0344999991)));
float s1023 = (step(-0.300000012, s1019) * step(s1019, 6.30000019));
float s1024 = (smoothstep((0.00359999994 + s100d), (0.00359999994 - s100d), s1022) * s1023);
(s1003 = lerp(s1003, float3(0.620000005, 0.579999983, 0.5), s1024));
(s1003 = lerp(s1003, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + s100d), (0.00150000001 - s100d), s1022) * s1023)));
(s100c += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((s1022 - 0.00260000001)))) * s1023));
(sc9d = lerp(sc9d, 0.349999994, s1024));
}
}
float s1025 = (s1009 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - s100b) / 0.504999995), 0.0, 1.0)));
float s1026 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - s100b) / 0.529999971), 0.0, 1.0), 0.720000029)));
float s1027 = max(((s1025 * 1.57079995) * s1026), (0.527999997 - s100b));
float s1028 = max(fwidth(s1027), 0.000300000014);
bool s13f9 = (s100a > 0.5);
if (s13f9)
{
(s13f9 = (s100b < 1.00999999));
}
if (s13f9)
{
float3 s1029 = s1003;
float s102a = (1.0 - smoothstep((-s1028), s1028, s1027));
(s1003 = lerp((s1003 * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, s1027))))), s1004, s102a));
(s100c += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, s1027))));
float s102b = (1.0 - smoothstep(0.000500000024, 0.00179999997, s1028));
(s1003 *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((s1027 + 0.0109999999))))) * s102b)));
(s1003 = lerp(s1003, min(float3(1.0, 1.0, 1.0), ((s1003 * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((s1027 + 0.0092000002)))) * step(0.400000006, frac(((s1007.x + s100b) * 210.0)))) * s102b) * 0.699999988)));
float s102c = ((s102a * (1.0 - smoothstep(0.00100000005, (0.00499999989 + s1028), abs((s1027 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, s1028)));
(s1003 *= (1.0 + (0.140000001 * s102c)));
(s100c += (0.000549999997 * s102c));
bool s13fa = (s100b > 0.540000021);
if (s13fa)
{
(s13fa = (s100b < 0.620000005));
}
if (s13fa)
{
float s102d = abs((s100b - 0.578000009));
float s102e = (1.0 - smoothstep(0.00120000006, 0.00449999981, s100d));
float s102f = (1.0 - smoothstep(0.00449999981, 0.0109999999, s100d));
float s1030 = ((s102a * smoothstep(0.0130000003, 0.0240000002, (-s1027))) * s102f);
float s1031 = (s1030 * (1.0 - smoothstep((0.0130000003 - s100d), (0.0130000003 + s100d), s102d)));
float s1032 = (1.0 - smoothstep(0.000449999992, (0.00115000003 + s100d), abs((s102d - 0.0109999999))));
float s1033 = (abs((frac(((s1007.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float s1034 = ((s1033 * 0.639999986) + s102d);
float s1035 = (1.0 - smoothstep(0.000479999988, (0.00135000004 + s100d), abs((s1034 - 0.00760000013))));
float s1036 = (1.0 - smoothstep(0.00100000005, (0.00200000009 + s100d), s1034));
float s1037 = ((s1031 * s102e) * max(s1032, max(s1035, s1036)));
(s1003 *= (1.0 - (0.180000007 * s1031)));
(s1003 = lerp(s1003, s1005, (0.639999986 * s1037)));
float s1038 = (s1031 * (1.0 - s102e));
float s1039 = (s1038 * (1.0 - smoothstep((0.00499999989 - s100d), (0.00499999989 + s100d), s102d)));
(s1003 = lerp(s1003, s1029, (0.340000004 * s1038)));
(s1003 = lerp(s1003, s1005, (0.400000006 * s1039)));
(s100c += ((0.000319999992 * s1031) + (0.000479999988 * s1037)));
}
float s103a = (smoothstep(0.944999993, 1.0, s100b) * s102a);
(s100c += ((s103a * 0.00159999996) * sin(((s1007.x * 420.0) + (2.0 * sin((s1007.x * 90.0)))))));
(s1003 *= (1.0 - (((0.119999997 * s103a) * (0.5 + (0.5 * sin(((s1007.x * 420.0) + (2.0 * sin((s1007.x * 90.0)))))))) * s100e)));
}
float s103b = (abs((s100b - 1.01800001)) - 0.0185000002);
float s13fb = {0};
if ((s1008 < 0.200000003))
{
(s13fb = smoothstep(s100d, (-s100d), s103b));
}
else
{
(s13fb = 0.0);
}
float s103c = s13fb;
(s1003 *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, s103b)) * step(0.0, s103b)) * step(s1008, 0.200000003))));
(s1003 = lerp(s1003, (s1004 * 0.899999976), s103c));
(s100c += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, s103b)) * step(s1008, 0.200000003)));
(s1003 = lerp(s1003, min(float3(1.0, 1.0, 1.0), ((s1004 * 1.35000002) + 0.0299999993)), ((((s103c * smoothstep(0.000899999985, 0.00039999999, abs((s103b + 0.00350000011)))) * step(0.400000006, frac((atan_emu(s1007.x, s1007.z) * 32.0)))) * s100e) * 0.699999988)));
return (s100c * s1006);
}
float f_cappuccio(inout float3 s103e, in float s103f, in bool s1040, in float s1041)
{
float s1042 = ((_uvUvp.x - 0.200000003) / 0.519999981);
float s1043 = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float s1044 = (s1042 * 660.0);
float s1045 = (s1043 * 275.0);
float s1046 = {0.0};
float s1047 = (abs((abs((s1042 - 0.5)) - lerp(0.155000001, 0.100000001, s1043))) * 660.0);
float s1048 = step(0.419999987, frac((s1045 * 0.300000012)));
float s1049 = step(0.419999987, frac((s1044 * 0.300000012)));
float s13fc = {0};
if (s1040)
{
(s13fc = 0.25);
}
else
{
(s13fc = 1.0);
}
float s104a = s13fc;
float s104b = max(fwidth(s1044), fwidth(s1045));
float s104c = (s1041 * (1.0 - smoothstep(0.5, 1.60000002, s104b)));
float s104d = exp((((-s1047) * s1047) / 1.60000002));
float s14ec = ((s1047 - 3.20000005) / 2.4000001);
float s104e = exp((-(s14ec * s14ec)));
float s104f = (smoothstep(0.75, 0.300000012, abs((s1047 - 4.19999981))) * s1048);
(s1046 += (((-0.00109999999 * s104d) + (0.000500000024 * s104e)) + (((0.000349999988 * s104f) * s104c) * s104a)));
(s103e *= (1.0 - ((0.379999995 * s104d) * s1041)));
(s103e = lerp(s103e, ((s103e * 1.5) + 0.0199999996), ((s104f * s104c) * 0.75)));
float s1050 = (s1045 - 21.0);
float s1051 = exp((((-s1050) * s1050) / 1.5));
float s1052 = (smoothstep(0.75, 0.300000012, abs((s1050 - 3.0))) * s1049);
float s14ed = ((s1045 - 9.0) / 5.0);
float s1053 = exp((-(s14ed * s14ed)));
(s1046 += (((-0.000899999985 * s1051) + ((0.000899999985 * s1053) * (0.850000024 + (0.150000006 * sin(((s1044 * 0.550000012) + (3.0 * f_onde(vec2_ctor((s1044 * 0.0399999991), 3.0))))))))) + (((0.000349999988 * s1052) * s104c) * s104a)));
(s103e *= (1.0 - ((0.340000004 * s1051) * s1041)));
(s103e = lerp(s103e, ((s103e * 1.5) + 0.0199999996), ((s1052 * s104c) * 0.75)));
float s1054 = (f_onde(vec2_ctor((s1045 * 0.0850000009), ((s1047 * 0.0199999996) + 7.0))) - 0.5);
float s1055 = (f_onde(vec2_ctor((s1044 * 0.0949999988), (s1045 * 0.0199999996))) - 0.5);
(s1046 += (lerp(0.449999988, 1.0, step(0.899999976, s104a)) * (((0.00159999996 * s1054) * exp(((-s1047) / 11.0))) + ((0.00139999995 * s1055) * exp(((-abs(s1050)) / 9.0))))));
float s1056 = min(s1044, (660.0 - s1044));
bool s13fe = (s103f < 0.5);
if (s13fe)
{
(s13fe = (s1056 < 74.0));
}
bool s13fd = s13fe;
if (s13fd)
{
(s13fd = (s1045 < 30.0));
}
if (s13fd)
{
float s1057 = ((9.0 + ((62.0 - s1056) * 0.150000006)) + (1.10000002 * sin((s1056 * 0.189999998))));
float s1058 = abs((s1045 - s1057));
float s1059 = (step(16.0, s1056) * step(s1056, 62.0));
float s105a = (smoothstep(2.0999999, 1.29999995, s1058) * s1059);
float2 s105b = (abs(vec2_ctor((s1056 - 33.0), (s1045 - 13.0))) - float2(4.5999999, 2.20000005));
float s105c = (length(max(s105b, 0.0)) - 1.60000002);
float s105d = smoothstep(0.5, -0.5, s105c);
float s105e = length(vec2_ctor((s1056 - 64.0), (s1045 - 9.0)));
float s105f = smoothstep(0.899999976, 0.300000012, abs((s105e - 3.0999999)));
float s1060 = smoothstep(3.20000005, 2.20000005, length(vec2_ctor((s1056 - 17.0), (s1045 - 16.0))));
float s1061 = (exp(((-max(0.0, (min((s1058 - 2.0), (s105c + 0.5)) + 1.0))) / 1.79999995)) * s1059);
(s103e *= (1.0 - ((0.300000012 * s1061) * s1041)));
(s105a = max(s105a, s1060));
(s1046 += ((((0.00159999996 * sqrt(max(0.0, (1.0 - ((s1058 * s1058) / 4.4000001))))) * s105a) + (0.00300000003 * s105d)) + (0.000699999975 * s105f)));
(s103e = lerp(s103e, (float3(0.0500000007, 0.0520000011, 0.0560000017) * (0.800000012 + ((0.400000006 * step(0.5, frac(((s1056 * 0.5) + (s1045 * 0.349999994))))) * s104c))), s105a));
(s103e = lerp(s103e, float3(0.0160000008, 0.0160000008, 0.0160000008), s105d));
(s103e = lerp(s103e, float3(0.300000012, 0.310000002, 0.319999993), s105f));
(s103e = lerp(s103e, float3(0.00400000019, 0.00400000019, 0.00400000019), (smoothstep(2.5999999, 2.0, s105e) * (1.0 - s105a))));
}
if ((s103f > 0.5))
{
(s103e = ((lerp(vec3_ctor(dot(s103e, float3(0.300000012, 0.5, 0.200000003))), s103e, 0.620000005) * 0.800000012) + 0.00600000005));
float2 s1062 = (vec2_ctor(s1044, s1045) * 0.550000012);
(s103e *= (1.0 - (((0.100000001 * s104c) * sin((s1062.x * 6.28299999))) * sin((s1062.y * 6.28299999)))));
float2 s1063 = (abs(vec2_ctor((s1044 - 330.0), (s1045 - 236.0))) - float2(15.0, 8.0));
float s1064 = smoothstep(0.600000024, -0.600000024, max(s1063.x, s1063.y));
(s103e = lerp(s103e, float3(0.0350000001, 0.0350000001, 0.0350000001), s1064));
(s103e = lerp(s103e, float3(0.550000012, 0.550000012, 0.550000012), ((((s1064 * s104c) * step(0.5, f_onde(vec2_ctor((s1044 * 0.899999976), (floor((s1045 * 0.280000001)) * 9.0))))) * step(abs((s1045 - 236.0)), 4.5)) * step(abs((s1044 - 330.0)), 11.0))));
}
return (s1046 * s1041);
}
float3 f_testaModello_float4(in float3 s106a, inout float4 s106b)
{
float s106c = step(0.899999976, s106b.y);
float s106d = step(0.449999988, s106b.w);
float s106e = step(0.100000001, (s106b.w - (0.5 * s106d)));
float s13ff = {0};
if ((s106c > 0.5))
{
(s13ff = 1.24000001);
}
else
{
(s13ff = (1.0 + (0.25 * s106b.y)));
}
float s106f = s13ff;
(s106b.y = s106c);
(s106b.w = s106d);
(s106a.z -= (0.0299999993 * s106e));
(s106a.y = (1.54999995 + (((s106a.y + (0.0500000007 * s106c)) - 1.54999995) / s106f)));
(s106a.xz /= s106f);
(s106a.y = (1.65999997 + ((s106a.y - 1.65999997) / (1.0 - (0.0350000001 * s106b.x)))));
(s106a.x /= (1.0 - (0.0450000018 * s106b.x)));
return s106a;
}
float f_attaccatura(in float s1071, in float s1072)
{
if ((s1071 < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((s1071 * 0.100000001)))) + ((s1072 * 0.0299999993) * smoothstep(10.0, 34.0, s1071))) - ((0.0240000002 * smoothstep(32.0, 50.0, s1071)) * (1.0 - (s1072 * 0.5))));
}
if ((s1071 < 65.0))
{
return lerp((1.72809994 + (s1072 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, s1071));
}
if ((s1071 < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, s1071));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, s1071));
}
float3 f_getAmbientLightIrradiance(const float3 s1076)
{
float3 s1077 = s1076;
return s1077;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s1084, inout _sIncidentLight_0 s1085)
{
(s1085._ucolor = s1084._ucolor);
(s1085._udirection = s1084._udirection);
(s1085._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s1089, const float3 s108a)
{
float s108b = dot(s108a, s1089._udirection);
float s108c = ((0.5 * s108b) + 0.5);
float3 s108d = lerp(s1089._ugroundColor, s1089._uskyColor, s108c);
return s108d;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s108f, const float3 s1090, const float s1091)
{
float s1092 = f_pow2(s1091);
float s1093 = ((2.0 * s1092) / (1.0 + s1092));
float s1094 = dot(s1090, s108f._udirection);
float s1095 = (0.5 * length(vec2_ctor(ddx(s1094), ddy(s1094))));
float s1096 = (f_pow2(s1093) * (1.0 - f_pow2(s1094)));
float s1097 = sqrt((f_pow2((s1094 + s1095)) + s1096));
float s1098 = sqrt((f_pow2((s1094 - s1095)) + s1096));
float s1099 = clamp(((s1094 / max((s1097 + s1098), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s108f._ugroundColor, s108f._uskyColor, s1099) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s109b, const float3 s109c, const float s109d)
{
float3 s109e = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s109f = normalize(lerp(s109b, s109c, f_pow4(s109d)));
(s109e += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s109f, s109d));
return s109e;
}
float f_V_GGX_SmithCorrelated(const float s10af, const float s10b0, const float s10b1)
{
float s10b2 = f_pow2(s10af);
float s10b3 = (s10b0 * sqrt((s10b2 + ((1.0 - s10b2) * f_pow2(s10b1)))));
float s10b4 = (s10b1 * sqrt((s10b2 + ((1.0 - s10b2) * f_pow2(s10b0)))));
return (0.5 / max((s10b3 + s10b4), 9.99999997e-07));
}
float f_D_GGX(const float s10b6, const float s10b7)
{
float s10b8 = f_pow2(s10b6);
float s10b9 = ((f_pow2(s10b7) * (s10b8 - 1.0)) + 1.0);
return ((0.318309873 * s10b8) / f_pow2(s10b9));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s10bb, const float3 s10bc, const float3 s10bd, const _sPhysicalMaterial_0 s10be)
{
float3 s10bf = s10be._uspecularColorBlended;
float s10c0 = s10be._uspecularF90;
float s10c1 = max(s10be._uroughness, 0.0450000018);
float s10c2 = f_pow2(s10c1);
float3 s10c3 = normalize((s10bb + s10bc));
float s10c4 = clamp(dot(s10bd, s10bb), 0.0, 1.0);
float s10c5 = clamp(dot(s10bd, s10bc), 0.0, 1.0);
float s10c6 = clamp(dot(s10bd, s10c3), 0.0, 1.0);
float s10c7 = clamp(dot(s10bc, s10c3), 0.0, 1.0);
float3 s10c8 = f_F_Schlick(s10bf, s10c0, s10c7);
float s10c9 = f_V_GGX_SmithCorrelated(s10c2, s10c4, s10c5);
float s10ca = f_D_GGX(s10c2, s10c6);
return (s10c8 * (s10c9 * s10ca));
}
void f_computeMultiscattering(const float2 s1102, const float3 s1103, const float s1104, inout float3 s1105, inout float3 s1106)
{
float3 s1107 = s1103;
float3 s1108 = ((s1107 * s1102.x) + (s1104 * s1102.y));
float s1109 = (s1102.x + s1102.y);
float s110a = (1.0 - s1109);
float3 s110b = (s1107 + ((1.0 - s1107) * 0.0476190001));
float3 s110c = ((s1108 * s110b) / (1.0 - (s110a * s110b)));
(s1105 += s1108);
(s1106 += (s110c * s110a));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s110e, const float3 s110f, const float3 s1110, const float3 s1111, const float3 s1112, const _sPhysicalMaterial_0 s1113, inout _sReflectedLight_0 s1114)
{
float s1115 = clamp(dot(s1110, s110e._udirection), 0.0, 1.0);
float3 s1116 = (s1115 * s110e._ucolor);
float3 s1117 = f_BRDF_GGX__sPhysicalMaterial_0(s110e._udirection, s1111, s1110, s1113);
(s1114._udirectSpecular += ((s1116 * s1117) * s1113._umultiScatteringCompensation));
float3 s1118 = normalize((s110e._udirection + s1111));
float s1119 = clamp(dot(s1111, s1118), 0.0, 1.0);
float3 s111a = f_F_Schlick(s1113._uspecularColor, s1113._uspecularF90, s1119);
float3 s111b = f_BRDF_Lambert(s1113._udiffuseContribution);
(s1114._udirectDiffuse += ((s1116 * s111b) * (1.0 - s111a)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s111d, const float3 s111e, const float3 s111f, const float3 s1120, const float3 s1121, const _sPhysicalMaterial_0 s1122, inout _sReflectedLight_0 s1123)
{
float3 s1124 = {0.0, 0.0, 0.0};
float3 s1125 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s1122._udfg, s1122._uspecularColor, s1122._uspecularF90, s1124, s1125);
float3 s1126 = ((s111d * f_BRDF_Lambert(s1122._udiffuseContribution)) * ((1.0 - s1124) - s1125));
(s1123._uindirectDiffuse += s1126);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s1128, const float3 s1129, const float3 s112a, const float3 s112b, const float3 s112c, const float3 s112d, const _sPhysicalMaterial_0 s112e, inout _sReflectedLight_0 s112f)
{
float3 s1130 = {0.0, 0.0, 0.0};
float3 s1131 = {0.0, 0.0, 0.0};
float3 s1132 = {0.0, 0.0, 0.0};
float3 s1133 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s112e._udfg, s112e._uspecularColor, s112e._uspecularF90, s1130, s1131);
f_computeMultiscattering(s112e._udfg, s112e._udiffuseColor, s112e._uspecularF90, s1132, s1133);
float3 s1134 = lerp(s1130, s1132, s112e._umetalness);
float3 s1135 = lerp(s1131, s1133, s112e._umetalness);
float3 s1136 = (s1128 * (s1134 + s1135));
(s112f._uindirectSpecular += s1136);
}
float f_getShadow_float4(const uint s1146, in float2 s1147, in float s1148, in float s1149, in float s114a, in float4 s114b)
{
float s114c = {1.0};
(s114b.xyz /= s114b.w);
(s114b.z += s1149);
bool s1402 = (s114b.x >= 0.0);
if (s1402)
{
(s1402 = (s114b.x <= 1.0));
}
bool s1401 = s1402;
if (s1401)
{
(s1401 = (s114b.y >= 0.0));
}
bool s1400 = s1401;
if (s1400)
{
(s1400 = (s114b.y <= 1.0));
}
bool s114d = s1400;
bool s1403 = s114d;
if (s1403)
{
(s1403 = (s114b.z <= 1.0));
}
bool s114e = s1403;
if (s114e)
{
float s114f = gl_texture2DLod(s1146, s114b.xy, 0.0).x;
(s114c = step(s114b.z, s114f));
}
return lerp(1.0, s114c, s1148);
}
float3x3 f_getTangentFrame(in float3 s1151, in float3 s1152, in float2 s1153)
{
float3 s1154 = ddx(s1151);
float3 s1155 = ddy(s1151);
float2 s1156 = ddx(s1153);
float2 s1157 = ddy(s1153);
float3 s1158 = s1152;
float3 s1159 = cross(s1155, s1158);
float3 s115a = cross(s1158, s1154);
float3 s115b = ((s1159 * s1156.x) + (s115a * s1157.x));
float3 s115c = ((s1159 * s1156.y) + (s115a * s1157.y));
float s115d = max(dot(s115b, s115b), dot(s115c, s115c));
float s1404 = {0};
if ((s115d == 0.0))
{
(s1404 = 0.0);
}
else
{
(s1404 = rsqrt(s115d));
}
float s115e = s1404;
return mat3_ctor((s115b * s115e), (s115c * s115e), s1158);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s1161 = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s1162 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s1163 = _uemissive;
{
float s1164 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s1405 = {0};
if ((_uvDis >= 0.0))
{
(s1405 = (s1164 > _uvDis));
}
else
{
(s1405 = (s1164 < (-_uvDis)));
}
if (s1405)
{
discard;
}
if ((s1164 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s1165 = int_ctor((_uvChi.z + 0.5));
int s1166 = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s1165, s1166);
bool s1167 = (s1166 == 18);
bool s1168 = {false};
if (s1167)
{
(s1166 = 5);
}
float3 s1169 = {0.5, 0.5, 0.5};
(sc9e = 0.0);
(sc9d = 0.75);
(sc9f = 1.0);
(sca0 = 0.0);
(sca2 = 0.0);
(sca1 = float3(0.5, 0.5, 1.0));
float s116a = length(_uvViewPosition);
float s116b = (1.0 - smoothstep(5.0, 11.0, s116a));
float2 s116c = (_uvUvp * 1280.0);
if ((s1165 < 12))
{
(sca1 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s1165))).xyz);
}
float s1406 = {0};
if ((s1165 == 11))
{
(s1406 = 1.0);
}
else
{
(s1406 = sca1.z);
}
(sc9f = s1406);
if ((s1165 < 8))
{
float s116d = max(smoothstep(0.340000004, 0.159999996, sc9f), smoothstep(0.720000029, 0.920000017, length(((sca1.xy * 2.0) - 1.0))));
(sc9f = lerp(sc9f, 0.720000029, s116d));
(sca1.xy = lerp(sca1.xy, float2(0.5, 0.5), s116d));
bool s1407 = (_uvChi.x > 44.5);
if (s1407)
{
(s1407 = (_uvChi.x < 49.5));
}
if (s1407)
{
(sc9f = 0.920000017);
(sca1 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s1165 == 1))
{
(sc9f = max(sc9f, 0.75));
(sca1.xy = lerp(sca1.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s1408 = (s1166 != 2);
if (s1408)
{
(s1408 = (_uvCav > -5.0));
}
if (s1408)
{
(sc9f = lerp(sc9f, 1.0, 0.5));
(sca1.xy = lerp(sca1.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s1166 == 15))
{
(sc9f = lerp(sc9f, 1.0, 0.850000024));
(sca1.xy = lerp(sca1.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s140a = (s1165 == 3);
if (s140a)
{
(s140a = (f_grezza(54.0).w > 0.5));
}
bool s1409 = s140a;
if (s1409)
{
(s1409 = (_uvRest.y > 0.600000024));
}
bool s116e = s1409;
if (s116e)
{
(sca1 = float3(0.5, 0.5, 1.0));
(sc9f = 1.0);
}
(sc9c = 0.0);
bool s140b = (_uvChi.x > 44.5);
if (s140b)
{
(s140b = (_uvChi.x < 46.5));
}
bool s116f = s140b;
bool s140c = (_uvCav > -5.0);
if (s140c)
{
(s140c = (!s116f));
}
bool s1170 = s140c;
bool s1412 = ((!gl_FrontFacing) && s1170);
if (s1412)
{
(s1412 = (_uvCav < 1.04999995));
}
bool s1411 = s1412;
if (s1411)
{
(s1411 = (s1165 < 3));
}
bool s1410 = s1411;
if (s1410)
{
(s1410 = (abs(_uvRest.x) > 0.129999995));
}
bool s140f = s1410;
if (s140f)
{
(s140f = (abs(_uvRest.x) < 0.519999981));
}
bool s140e = s140f;
if (s140e)
{
(s140e = (_uvRest.y < 1.45000005));
}
bool s140d = s140e;
if (s140d)
{
(s140d = (_uvRest.y > 0.970000029));
}
if (s140d)
{
discard;
}
if ((s1165 == 13))
{
float s1171 = floor((_uvUvp.x * 8.0));
float s1172 = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s1173 = (_uvUvp.y * 2000.0);
float s1174 = abs((s1172 - 0.5));
float4 s1175 = f_tinta(0.0);
float4 s1176 = f_tinta(1.0);
float4 s1177 = f_tinta(2.0);
float3 s1178 = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s1175.xyz, s1176.xyz, f_tinta(3.0).xyz);
float s1179 = max(fwidth(s1173), 0.00100000005);
(sc9c = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s117a = f_grezza(29.0);
int s117b = (int_ctor(((s117a.w * 255.0) + 0.5)) - 1);
float s117c = {0};
if ((s117b < 7))
{
(s1175.xyz = f_taglioCalzone_int(s1175.xyz, f_lin_float4(s117a), s117b, 0.000600000028, s117c));
}
}
if ((s1171 < 0.5))
{
float s117d = smoothstep(0.135000005, 0.125, s1174);
float s117e = (smoothstep(0.170000002, 0.155000001, s1174) * (1.0 - s117d));
float s117f = ((smoothstep(0.0299999993, 0.0199999996, abs((s1174 - 0.330000013))) * step(0.379999995, frac((s1173 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1179)));
float s1180 = frac(((s1173 / 2.5999999) + (step(0.5, s1172) * 0.5)));
float s1181 = (smoothstep(0.119999997, 0.239999995, s1180) * smoothstep(0.879999995, 0.75999999, s1180));
float s1182 = (1.0 - smoothstep(0.699999988, 1.60000002, s1179));
(s1169 = (s1178 * 0.959999979));
(s1169 = lerp(s1169, (s1177.xyz * 0.550000012), s117e));
(s1169 = lerp(s1169, lerp((s1177.xyz * 0.620000005), (s1177.xyz * lerp(0.280000001, 1.14999998, s1181)), s1182), s117d));
(s1169 *= (1.0 + (0.5 * s117f)));
(sc9f = (1.0 - (0.550000012 * s117e)));
(sca2 = (((((s117d * s1181) * s1182) * 0.000600000028) - (s117f * 0.000199999995)) * s116b));
(sc9d = lerp(0.819999993, 0.419999987, s117d));
(sc9c = (1.0 - s117d));
}
else
{
if ((s1171 < 1.5))
{
(s1169 = lerp(s1177.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(sc9d = 0.360000014);
(sc9e = 0.550000012);
(sc9c = 0.0);
}
else
{
if ((s1171 >= 3.0))
{
(s1169 = f_tessutoCucito(_uvUvp, s1175.xyz, s1176.xyz, s1177.xyz, sca2, sc9d));
(sca2 *= s116b);
}
else
{
if ((s1173 >= 200.0))
{
float s1413 = {0};
if ((_uvChi.x > 24.5))
{
(s1413 = 1.0);
}
else
{
(s1413 = 0.0);
}
(s1169 = f_rifinituraTuta(s1172, s1173, s1175.xyz, s1176.xyz, s1177.xyz, s1178, s1413, sca2, sc9d, sc9e, sc9c));
(sca2 *= s116b);
}
else
{
(s1169 = (s1178 * 0.800000012));
float s1183 = ((smoothstep(0.0179999992, 0.00999999978, abs((s1174 - 0.400000006))) * step(0.379999995, frac((s1173 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1179)));
(s1169 *= (1.0 + (0.699999988 * s1183)));
(sca2 = (((-s1183) * 0.000199999995) * s116b));
(sc9d = 0.800000012);
}
}
}
}
}
else
{
if ((s1166 == 8))
{
float4 s1184 = f_grezza(55.0);
float4 s1185 = f_grezza(56.0);
float3 s1186 = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s1184.x * 4.0) + 0.5)))).xyz;
bool s1414 = (_uvUvp.x > 0.200000003);
if (s1414)
{
(s1414 = (_uvUvp.y > 0.870000005));
}
bool s1188 = s1414;
bool s1416 = (!s1188);
if (s1416)
{
(s1416 = (_uvUvp.y > 0.61500001));
}
bool s1415 = s1416;
if (s1415)
{
(s1415 = (_uvRest.y > 1.54999995));
}
bool s1189 = s1415;
float4 s118a = f_tinta(0.0);
if (s1188)
{
(s1169 = f_irideGente(s1186, f_lin_float4(f_grezza(57.0)), _uvUvp, s116a, _uvCav));
(sc9d = 0.159999996);
(sca1.xy = float2(0.5, 0.5));
}
else
{
if (s1189)
{
float s118b = (smoothstep(0.419999987, 0.600000024, (s1186.y / max(0.00999999978, s1186.x))) * smoothstep(0.0350000001, 0.119999997, s1186.x));
(s1169 = lerp((s1186 * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s1186.x))), s118b));
(sc9d = lerp(0.850000024, 0.25999999, s118b));
(sc9f = lerp(0.300000012, 1.0, s118b));
(sca3 = s118b);
}
else
{
(s1186 = lerp(float3(0.5, 0.223000005, 0.134000003), s1186, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s118c = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s14ee = ((s118c.x - 0.0480000004) / 0.0240000002);
float s14ef = ((s118c.y - 1.64600003) / 0.0219999999);
float s14f0 = (s118c.x / 0.0179999992);
float s14f1 = ((s118c.y - 1.648) / 0.0170000009);
float s118d = ((exp(((-(s14ee * s14ee)) - (s14ef * s14ef))) + ((0.899999976 * exp(((-(s14f0 * s14f0)) - (s14f1 * s14f1)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s118c.x)) * step(abs((s118c.y - 1.66499996)), 0.0399999991)));
(s1169 = ((s1186 * s118a.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s1169 = lerp(s1169, (s1169 * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s118d, 0.0, 1.0) * s1185.y) * 0.550000012)));
{
float s118e = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s118f = (smoothstep(1.70000005, 1.73500001, s118c.y) * s118e);
float s1190 = (smoothstep(1.625, 1.60000002, s118c.y) * s118e);
float s14f2 = ((s118c.x - 0.0340000018) / 0.0160000008);
float s14f3 = ((s118c.y - 1.67200005) / 0.00800000038);
float s1191 = (exp(((-(s14f2 * s14f2)) - (s14f3 * s14f3))) * s118e);
float s1192 = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s1169 *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s118f) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s1190)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s1191)) * (1.0 + (s1192 * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s1193 = f_tinta(5.0).xyz;
float3 s1194 = f_tinta(10.0).xyz;
float s1195 = {0.0};
float s1196 = {0.0};
float s1197 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s1198 = f_grezza(58.0);
float3 s1199 = f_testaModello_float4(_uvRest, s1198);
float s119a = abs(degrees(atan_emu(s1199.x, (s1199.z - 0.00800000038))));
float s119b = f_attaccatura(s119a, s1185.z);
float s119c = ((f_onde(vec2_ctor((s119a * 1.89999998), (s1199.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s119a * 5.0), (s1199.y * 160.0))) * 0.00600000005));
float s119d = (((s1199.y - s119b) + s119c) - 0.00800000038);
float s119e = ((smoothstep(-0.00400000019, 0.00999999978, s119d) * s1185.x) * (1.0 - (s1198.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s1199.y - (s119c * 2.0))))), smoothstep(68.0, 58.0, s119a)))));
float s119f = f_caso(floor((_uvUvp * 1500.0)));
(s119e *= lerp(lerp(0.349999994, 1.0, s119f), 1.0, smoothstep(0.449999988, 0.899999976, s1185.x)));
(s1169 = lerp(s1169, (lerp(s1193, s1169, (0.300000012 * s1198.w)) * lerp((0.579999983 + (0.360000014 * s1197)), 0.800000012, s1198.w)), clamp(s119e, 0.0, 0.970000029)));
(s1195 = s119e);
(sc9f *= (1.0 - (0.200000003 * s119e)));
}
float3 s11a0 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s11a1 = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(_uvUvp.x) * 2600.0))));
float s11a2 = clamp(((max((s11a0.y * s1184.y), (s11a0.z * s1184.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s11a1))), 0.0, 0.920000017);
(s1169 = lerp(s1169, lerp((s1194 * (0.699999988 + (0.400000006 * s11a1))), (s1169 * 0.5), 0.180000007), s11a2));
bool s1417 = (f_grezza(58.0).x > 0.100000001);
if (s1417)
{
(s1417 = (_uvRest.z > 0.0500000007));
}
if (s1417)
{
float4 s11a3 = f_grezza(58.0);
float3 s11a4 = f_testaModello_float4(_uvRest, s11a3);
float s11a5 = s11a4.y;
float s11a6 = abs(s11a4.x);
float s11a7 = ((1.69550002 + (0.00879999995 * sin((clamp(((s11a6 - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s11a6)));
float s11a8 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s11a6))));
float s11a9 = (((smoothstep(s11a8, (s11a8 * 0.25), abs((s11a5 - s11a7))) * smoothstep(0.0115, 0.0199999996, s11a6)) * smoothstep(0.0595000014, 0.0500000007, s11a6)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s11a6 * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s1169 = lerp(s1169, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s11a9 * 0.720000029)));
}
{
float s11aa = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s11aa > 0.5))
{
float2 s11ab = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s11ac = ((_uvUvp.y * 1024.0) > 413.0);
float s1418 = {0};
if (s11ac)
{
(s1418 = 18.5);
}
else
{
(s1418 = 16.5);
}
float s11ad = (s1418 * sqrt(max(0.0, (1.0 - pow((s11ab.x / 50.0), 2.20000005)))));
float s11ae = (smoothstep(1.20000005, -1.20000005, (s11ab.y - s11ad)) * step(s11ab.x, 50.0));
float s11af = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s11b0 = (s11ae * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s11af * 91.0), 2.0))));
float3 s1419 = {0, 0, 0};
if ((s11af < 0.400000006))
{
(s1419 = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s141a = {0, 0, 0};
if ((s11af < 0.699999988))
{
(s141a = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s141a = float3(0.980000019, 0.660000026, 0.600000024));
}
(s1419 = s141a);
}
float3 s11b1 = s1419;
(s1169 *= lerp(float3(1.0, 1.0, 1.0), s11b1, s11b0));
(s1196 = s11ae);
}
}
(sc9d = lerp(0.5, 0.720000029, s11a2));
(sc9d = lerp(sc9d, 0.300000012, s1196));
(sc9d = lerp(sc9d, 0.860000014, clamp(s1195, 0.0, 1.0)));
float s14f4 = (s118c.x / 0.0299999993);
(sc9d -= ((0.100000001 * exp((-(s14f4 * s14f4)))) * step(1.62, s118c.y)));
float2 s11b2 = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(sca1.xy += ((s11b2 * s1184.w) * 1.5));
(sca2 = (((s1197 * 0.000119999997) + ((s11a2 * s1197) * 0.000600000028)) * s116b));
(s1169 = lerp(s1169, (s1169 * float3(0.899999976, 0.819999993, 0.800000012)), (s1184.w * 0.300000012)));
{
float2 s11b3 = (_uvUvp * 1450.0);
float s11b4 = (1.0 - smoothstep(0.349999994, 1.0, max(fwidth(s11b3.x), fwidth(s11b3.y))));
if ((s11b4 > 0.00999999978))
{
float2 s11b5 = floor(s11b3);
float2 s11b6 = ((frac(s11b3) - 0.5) - ((vec2_ctor(f_caso(s11b5), f_caso((s11b5 + 5.0))) - 0.5) * 0.600000024));
float s14f5 = ((s118c.x - 0.0199999996) / 0.0299999993);
float s14f6 = ((s118c.y - 1.65499997) / 0.0350000001);
float s11b7 = ((smoothstep(0.340000004, 0.0500000007, length(s11b6)) * (0.349999994 + (0.649999976 * f_caso((s11b5 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s14f5 * s14f5)) - (s14f6 * s14f6)))));
float s11b8 = f_onde((_uvUvp * 210.0));
(sca2 -= (((s11b7 * 5.99999985e-05) * s11b4) * (1.0 - s11a2)));
(s1169 *= (1.0 - ((s11b7 * 0.129999995) * s11b4)));
(sc9d += ((0.0799999982 * s11b7) * s11b4));
(s1169 *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s11b8 - 0.5) * 1.20000005) * s11b4)));
}
}
f_bagnata(s1169, s116a, vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 0.0850000009), _uvRest.y), -1.0, clamp(s1195, 0.0, 1.0));
bool s141b = (f_grezza(53.0).y > 0.5);
if (s141b)
{
(s141b = (f_grezza(54.0).w > 0.5));
}
if (s141b)
{
(s1169 *= (1.0 - (0.379999995 * clamp(s1195, 0.0, 1.0))));
}
if ((s116a < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s1184.w, s116a, sca2, sc9d, sc9f);
}
}
}
}
else
{
bool s141c = (s1166 == 7);
if ((!s141c))
{
(s141c = (s1166 == 9));
}
if (s141c)
{
float3 s11b9 = f_tinta(0.0).xyz;
if ((s1166 == 9))
{
(s1169 = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
float s11ba = f_versoPolso();
(s1169 = ((lerp(s1169, float3(0.5, 0.223000005, 0.134000003), s11ba) * s11b9) * float3(1.85000002, 2.9000001, 3.5999999)));
(sc9d = 0.550000012);
(sca1 = lerp(sca1, float3(0.5, 0.5, 1.0), s11ba));
(sc9f = lerp(sc9f, 1.0, s11ba));
f_bagnata(s1169, s116a, vec2_ctor((_uvRest.x + _uvRest.z), _uvRest.y), -1.0, 0.0);
}
else
{
(sca1 = float3(0.5, 0.5, 1.0));
(sc9f = 1.0);
(s1169 = ((float3(0.5, 0.223000005, 0.134000003) * s11b9) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s1169, s116a);
}
}
else
{
if ((s1165 == 12))
{
float4 s11bb = f_tinta(0.0);
float4 s11bc = f_tinta(1.0);
float4 s11bd = f_tinta(2.0);
float s11be = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s11bf = ((_uvUvp.y * 2.0) - 1.0);
float s11c0 = max(fwidth(s11be), 0.00999999978);
float s11c1 = max(fwidth(s11bf), 0.00100000005);
float s11c2 = (1.0 - smoothstep(0.600000024, 2.20000005, s11c0));
(sca1 = float3(0.5, 0.5, 1.0));
(sc9f = 1.0);
float s11c3 = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s11c4 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s11c5 = (smoothstep((0.0199999996 + s11c1), (0.0199999996 - s11c1), s11bf) * smoothstep(9.0, 11.0, s11be));
float s11c6 = (smoothstep((-9.0 - s11c0), (-9.0 + s11c0), s11be) * smoothstep((9.0 + s11c0), (9.0 - s11c0), s11be));
(s1169 = (s11bb.xyz * (0.860000014 + (0.219999999 * s11c3))));
(sc9d = 0.720000029);
(sca2 = (((s11c4 - 0.5) * 0.000199999995) * s11c2));
float s11c7 = (step(0.5, frac((s11be * 0.550000012))) * (1.0 - s11c5));
(s1169 *= (1.0 - ((0.0700000003 * s11c7) * s11c2)));
float s11c8 = smoothstep(0.0500000007, 0.349999994, s11bf);
float s11c9 = ((s11c8 * smoothstep(76.0, 80.0, s11be)) * smoothstep(102.0, 98.0, s11be));
float s11ca = (abs((frac(((s11be - 104.0) / 11.5)) - 0.5)) * 11.5);
float s11cb = ((s11c8 * smoothstep(104.0, 106.0, s11be)) * smoothstep(1.60000002, 0.200000003, s11ca));
(sca2 -= ((s11cb * 0.0013) * s11c2));
(s1169 *= (1.0 - ((0.400000006 * s11cb) * s11c2)));
(sc9f *= (1.0 - ((0.300000012 * s11cb) * s11c2)));
float s11cc = min(min(abs((s11be - 78.0)), abs((s11be - 100.0))), abs((s11be - 40.0)));
float s11cd = (s11c8 * smoothstep(1.5, 0.200000003, s11cc));
(sca2 += (((s11c9 * 0.00120000006) * s11c2) - ((s11cd * 0.00100000005) * s11c2)));
(s1169 = lerp(s1169, (s11bc.xyz * (0.899999976 + (0.200000003 * s11c3))), (s11c9 * 0.850000024)));
(s1169 *= (1.0 - ((0.349999994 * s11cd) * s11c2)));
(s1169 = lerp(s1169, (s11bc.xyz * ((0.620000005 + (0.300000012 * s11c3)) + (0.180000007 * s11c4))), s11c5));
(sc9d = lerp(sc9d, 0.550000012, s11c5));
(sca2 += ((s11c5 * (((s11c4 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s11be * 0.550000012) + (3.0 * s11c3)))) * smoothstep(12.0, 40.0, s11be)))) * s11c2));
float s11ce = (smoothstep(0.100000001, 0.0199999996, abs((s11bf - 0.0199999996))) * smoothstep(12.0, 16.0, s11be));
(sca2 -= ((s11ce * 0.000899999985) * s11c2));
(s1169 *= (1.0 - ((0.400000006 * s11ce) * s11c2)));
float s11cf = ((smoothstep(0.0500000007, 0.0, abs((abs((s11bf - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s11be / 3.4000001)))) * smoothstep(12.0, 16.0, s11be));
(s1169 = lerp(s1169, ((s1169 * 1.60000002) + 0.0500000007), ((s11cf * 0.5) * s11c2)));
(s1169 = lerp(s1169, (s11bd.xyz * (0.850000024 + (0.200000003 * s11c4))), s11c6));
(sca2 += ((s11c6 * 0.00139999995) * s11c2));
if ((s11be < -9.0))
{
float s11d0 = sin((s11be * 1.70000005));
(sca2 += ((s11d0 * 0.000500000024) * s11c2));
(s1169 *= (0.860000014 + ((0.100000001 * s11d0) * s11c2)));
}
float3 s11d1 = (_uvRest * 1000.0);
float s11d2 = ((f_onde(vec2_ctor(((s11d1.x * 0.109999999) + (s11d1.z * 0.0500000007)), ((s11d1.y * 0.109999999) - (s11d1.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s11d1.x * 0.370000005) + (s11d1.z * 0.209999993)), ((s11d1.y * 0.349999994) - (s11d1.z * 0.239999995)))) * 0.400000006));
float s11d3 = (smoothstep(0.600000024, 0.74000001, s11d2) * s11c8);
(s1169 = lerp(s1169, float3(0.800000012, 0.850000024, 0.910000026), ((s11d3 * smoothstep(60.0, 110.0, s11be)) * 0.419999987)));
(sc9d = lerp(sc9d, 0.860000014, (s11d3 * 0.600000024)));
}
else
{
if ((s1166 == 10))
{
float4 s11d4 = f_tinta(0.0);
(s1169 = s11d4.xyz);
(sc9d = s11d4.w);
float s11d5 = (_uvChi.x - 30.0);
float s11d6 = _uvRest.y;
float s11d7 = ((_uvUvp.y - 0.5) * 40.0);
float s11d8 = (fwidth((_uvUvp.x * 1000.0)) + fwidth((_uvRest.y * 1000.0)));
float s11d9 = (1.0 - smoothstep(0.5, 1.60000002, s11d8));
bool s11da = (f_tinta((-s11d5)).w > 0.5);
(sca1 = float3(0.5, 0.5, 1.0));
(sc9f = clamp((0.620000005 + (s11d6 * 3.20000005)), 0.5, 1.0));
float s11db = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s11dc = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s11dd = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s11d6 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s11d6 * 83.0))) * 0.349999994));
float2 s11de = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s11df = ((s11de.x * 0.246999994) + (s11de.y * 0.968999982));
float s11e0 = ((s11de.x * 0.968999982) - (s11de.y * 0.246999994));
float s11e1 = (max(fwidth(s11df), fwidth(s11d6)) * 1000.0);
float s11e2 = (1.0 - smoothstep(0.5, 1.60000002, s11e1));
if ((s11d5 > 3.5))
{
(sc9e = 0.899999976);
(sc9d = (0.300000012 + (0.180000007 * s11db)));
}
else
{
if ((s11d5 > 2.5))
{
(sc9d = 0.819999993);
(s1169 *= (0.800000012 + (0.400000006 * s11db)));
(s1169 += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s11dd)) * step(s11d6, 0.0599999987)));
(sca2 = ((s11dc * 0.000300000014) * s11d9));
}
else
{
bool s141d = s11da;
if (s141d)
{
(s141d = (s11d5 < 1.5));
}
if (s141d)
{
float s11e3 = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s14f7 = ((s11e3 - 0.0920000002) / 0.0299999993);
float s11e4 = ((exp((-(s14f7 * s14f7))) * smoothstep(0.0549999997, 0.0850000009, s11d6)) * smoothstep(0.135000005, 0.100000001, s11d6));
float s11e5 = sin(((s11e3 * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(sca2 = ((((s11dc - 0.5) * 0.000500000024) + ((s11e4 * s11e5) * 0.00100000005)) * s11d9));
(s1169 *= ((0.800000012 + (0.25999999 * s11db)) + (0.159999996 * s11dc)));
(s1169 *= (1.0 - ((0.219999999 * s11e4) * smoothstep(0.200000003, -0.899999976, s11e5))));
float s11e6 = ((smoothstep(0.5, 0.779999971, s11dd) * max(smoothstep(0.135000005, 0.165000007, s11e3), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s11d6));
(s1169 = lerp(s1169, ((s1169 * 1.45000005) + 0.0350000001), (s11e6 * 0.699999988)));
(sc9d += ((0.100000001 * s11dc) + (0.119999997 * s11e6)));
if ((s11d5 > 0.5))
{
(sc9d = 0.850000024);
(sca2 += ((0.00079999998 * s11d9) * s11dc));
}
else
{
float s11e7 = ((((s11df - 0.145999998) + ((s11e0 * s11e0) * 9.0)) + ((s11d6 - 0.0700000003) * 0.349999994)) * 1000.0);
float s11e8 = (((s11df - 0.061999999) + ((s11d6 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s11e7) < abs(s11d7)))
{
(s11d7 = s11e7);
}
bool s141e = (abs(s11e0) > 0.0240000002);
if (s141e)
{
(s141e = (abs(s11e8) < abs(s11d7)));
}
if (s141e)
{
(s11d7 = s11e8);
}
(sca2 += (((smoothstep(-0.600000024, 0.400000006, s11e7) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s11e8) * step(0.0240000002, abs(s11e0))) * 0.000600000028)) * s11e2));
(s11d9 = max(s11d9, s11e2));
float s11e9 = abs((abs(s11d7) - 2.20000005));
float s141f = {0};
if ((abs((s11d7 - s11e7)) < 0.00999999978))
{
(s141f = (s11e0 * 1000.0));
}
else
{
float s1420 = {0};
if ((abs((s11d7 - s11e8)) < 0.00999999978))
{
(s1420 = (s11d6 * 1200.0));
}
else
{
(s1420 = (_uvUvp.x * 1000.0));
}
(s141f = s1420);
}
float s11ea = (smoothstep(0.75, 0.25, s11e9) * step(0.340000004, frac((s141f / 3.79999995))));
(sca2 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s11d7))) * s11d9));
(sca2 += ((0.000500000024 * s11ea) * s11d9));
(s1169 *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s11d7))) * s11d9)));
(s1169 = lerp(s1169, ((s1169 * 1.89999998) + 0.0599999987), ((s11ea * 0.75) * s11d9)));
}
}
else
{
if ((s11d5 > 1.5))
{
float s1421 = {0};
if (s11da)
{
(s1421 = 0.800000012);
}
else
{
(s1421 = 0.360000014);
}
(sc9d = s1421);
if (s11da)
{
(s1169 *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(sc9d = (s11d4.w + (0.100000001 * s11db)));
(s1169 *= (0.930000007 + (0.100000001 * s11db)));
if ((s11d5 < 0.5))
{
(sca2 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s11e0 - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s11d6)) * s11e2));
}
int s11eb = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s1423 = (s11eb >= 0);
if (s1423)
{
(s1423 = (s11e0 > 0.0));
}
bool s1422 = s1423;
if (s1422)
{
(s1422 = (s11d6 < 0.109999999));
}
if (s1422)
{
float s1424 = {0};
if ((_uvRest.x > 0.0))
{
(s1424 = -0.0120000001);
}
else
{
(s1424 = 0.0120000001);
}
float2 s11ec = f_scritta_int(s11eb, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s11df), s11d6), vec2_ctor(s1424, 0.0469999984), 0.0900000036);
float s11ed = smoothstep(0.25, 0.75, max(s11ec.x, s11ec.y));
float3 s1425 = {0, 0, 0};
if ((dot(s11d4.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s1425 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s1425 = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s1169 = lerp(s1169, s1425, s11ed));
}
float s11ee = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s11d6));
(s1169 = lerp(s1169, ((s1169 * 0.699999988) + 0.159999996), ((s11ee * 0.5) * s11d9)));
(sc9d += ((0.25 * s11ee) * s11d9));
}
}
}
}
float s11ef = max(s11e1, (fwidth(s11e0) * 1000.0));
bool s1426 = (!s11da);
if (s1426)
{
(s1426 = (s116b > 0.00100000005));
}
if (s1426)
{
float s11f0 = (s116b * (1.0 - smoothstep(0.540000021, 1.64999998, s11ef)));
float s11f1 = (s116b * (1.0 - smoothstep(1.70000005, 5.19999981, s11ef)));
float s11f2 = ((s11dc - 0.5) * s11f0);
float s11f3 = (s11db - 0.5);
bool s11f4 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s11d5 < 1.5))
{
float s11f5 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s116b);
float s11f6 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s11d6 - 0.0260000005))));
float s11f7 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s11d6 - 0.119999997) - (0.0419999994 * s11df)))));
float s11f8 = (max(s11f6, s11f7) * s11f1);
float s11f9 = max(s11f5, (0.560000002 * s11f8));
(sc9f *= (1.0 - (0.560000002 * s11f9)));
float s11fa = max(smoothstep(0.103, 0.158000007, s11df), (1.0 - smoothstep(-0.108000003, -0.075000003, s11df)));
float s11fb = max(s11fa, smoothstep(0.0250000004, 0.0460000001, abs(s11e0)));
float s11fc = ((s11fb * (1.0 - smoothstep(0.0359999985, 0.0900000036, s11d6))) * smoothstep(0.319999993, 0.680000007, s11dd));
float s11fd = abs((frac(((((270.0 * s11d6) + (15.0 * s11df)) + (7.0 * abs(s11e0))) + (0.189999998 * s11f3))) - 0.5));
float s11fe = (((1.0 - smoothstep(0.0149999997, 0.140000001, s11fd)) * s11fc) * s11f0);
float3 s11ff = (s1169 * ((0.949999988 + (0.0719999969 * s11f3)) + (0.0520000011 * s11f2)));
(s11ff = lerp(s11ff, vec3_ctor(dot(s1169, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s1169 = (lerp(s1169, s11ff, s116b) * (1.0 - (0.379999995 * s11f9))));
(s1169 = lerp(s1169, ((s1169 * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s11fe * 0.709999979)));
float s1427 = {0};
if ((s11d5 < 0.5))
{
(s1427 = 0.540000021);
}
else
{
(s1427 = 0.610000014);
}
float s1200 = ((s1427 + (0.0900000036 * s11f3)) + (0.0949999988 * s11f2));
float s1201 = max(0.0, ((sc9d - s11d4.w) - (0.100000001 * s11db)));
(sc9d = lerp(sc9d, (((s1200 + (0.104999997 * s11fc)) + (0.100000001 * s11f9)) + s1201), s116b));
(sca2 += (((0.00013 * s11f2) - (0.000220000002 * s11fe)) - (0.000349999988 * s11f8)));
}
else
{
if ((s11d5 > 3.5))
{
float s1202 = abs((frac((((590.0 * s11d6) + (34.0 * s11df)) - (0.0799999982 * s11f3))) - 0.5));
float s1203 = ((0.25 - s1202) * s11f0);
float s1428 = {0};
if (s11f4)
{
(s1428 = 0.419999987);
}
else
{
(s1428 = 0.219999999);
}
float3 s1204 = lerp(s1169, float3(0.460000008, 0.50999999, 0.560000002), s1428);
(s1169 = (lerp(s1169, s1204, s116b) * ((1.0 + (0.219999999 * s1203)) + (0.0549999997 * s11f2))));
(sc9e = lerp(sc9e, 0.75999999, s116b));
(sc9d = lerp(sc9d, ((0.414999992 + (0.140000001 * s1203)) + (0.0799999982 * s11f2)), s116b));
(sca2 += (s1203 * 0.000150000007));
}
else
{
if ((s11d5 > 2.5))
{
float s1205 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s11d6));
float s1206 = smoothstep(0.0260000005, 0.0520000011, abs((s11df - 0.0109999999)));
float s1207 = abs((frac(((56.0 * s11df) + (8.0 * abs(s11e0)))) - 0.5));
float s1208 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s1207)) * s1205) * s1206) * s11f1);
float s1209 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s11d6)) * s1206) * s116b);
(s1169 *= ((1.0 - (0.379999995 * s1208)) + (0.100000001 * s11f2)));
(s1169 += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s1209));
(sc9f *= (1.0 - (0.340000004 * s1208)));
float s1429 = {0};
if (s11f4)
{
(s1429 = 0.74000001);
}
else
{
(s1429 = 0.860000014);
}
(sc9d = lerp(sc9d, ((s1429 + (0.0500000007 * s11f2)) - (0.119999997 * s1208)), s116b));
(sca2 += ((0.000230000005 * s11f2) - (0.000850000011 * s1208)));
}
else
{
float s120a = ((0.25 - abs((frac(((242.0 * s11d6) + (15.0 * s11e0))) - 0.5))) * s11f0);
(s1169 *= ((1.0 + (0.180000007 * s120a)) + (0.0649999976 * s11f2)));
(sc9d = lerp(sc9d, ((0.50999999 + (0.0649999976 * s11f3)) + (0.115000002 * s120a)), s116b));
(sca2 += (0.000300000014 * s120a));
}
}
}
}
float s120b = ((f_onde(vec2_ctor(((s11df * 62.0) + (s11d6 * 21.0)), ((s11e0 * 74.0) + (s11d6 * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s11df * 171.0) - (s11d6 * 60.0)), ((s11e0 * 160.0) + (s11d6 * 214.0)))) * 0.379999995));
float s120c = ((smoothstep(0.0489999987, 0.00600000005, (s11d6 + (0.0340000018 * (s120b - 0.5)))) * smoothstep(0.560000002, 0.689999998, s120b)) * step(0.00150000001, s11d6));
(s1169 = lerp(s1169, float3(0.779999971, 0.829999983, 0.899999976), (s120c * 0.779999971)));
(sc9d = lerp(sc9d, 0.860000014, s120c));
(sc9e *= (1.0 - s120c));
(sca2 += ((s120c * 0.000600000028) * s11e2));
if (s11da)
{
(s1169 *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s11d6))));
}
}
else
{
if ((s1166 == 20))
{
float s120d = (_uvUvp.x * 32.0);
float s120e = floor(s120d);
float s120f = clamp(((frac(s120d) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s1210 = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s1211 = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s1212 = (_uvChi.x - (s1211 * 5.0));
float3 s1213 = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s1211 * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s1213 = max(s1213, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s142a = (s1212 > 0.5);
if (s142a)
{
(s142a = (s1212 < 1.5));
}
if (s142a)
{
(s1169 = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s120f * 22.0)))))));
(sc9d = 0.800000012);
}
else
{
float s1214 = step(1.5, s1211);
float s1215 = floor((s120e / 8.0));
float s142b = {0};
if ((s1215 < 0.5))
{
(s142b = 5.0);
}
else
{
float s142c = {0};
if ((s1215 < 1.5))
{
(s142c = 12.0);
}
else
{
float s142d = {0};
if ((s1215 < 2.5))
{
(s142d = 34.0);
}
else
{
(s142d = 64.0);
}
(s142c = s142d);
}
(s142b = s142c);
}
float s1216 = s142b;
float s1217 = step(1.5, s1215);
float s1218 = ((s120f * s1216) + (((s120f * (1.0 - s120f)) * s1216) * ((0.135000005 * sin((((s1210 * (7.0 + (s1214 * 2.0))) + s120e) + (2.5999999 * s120f)))) + ((s1217 * 0.0500000007) * sin((((s1210 * 13.0) + (s120f * 9.0)) + (s120e * 2.0)))))));
float s1219 = floor(s1218);
float s121a = f_caso(vec2_ctor((s1219 + 0.5), (s120e + 0.5)));
float s121b = f_caso(vec2_ctor(((s120e * 3.0) + 1.5), (s1219 + 7.5)));
float s121c = max(fwidth(s1218), 0.00100000005);
float s121d = f_caso(vec2_ctor((floor((s1218 / 5.0)) + 0.5), (s120e + 9.5)));
float s121e = step(floor((_uvUvp.y * 16.0)), 0.5);
float s121f = (s116b * (1.0 - smoothstep(0.5, 1.39999998, s121c)));
if ((s1211 == 2.0))
{
float s1220 = (s116b * (1.0 - s121f));
(s121a = lerp(s121a, (0.349999994 + (0.300000012 * frac((s120e * 0.617999971)))), (0.730000019 * s1220)));
(s121b = lerp(s121b, 0.5, (0.519999981 * s1220)));
}
if ((s116a < 14.0))
{
float s1221 = max(fwidth(s1210), 0.00400000019);
float s1222 = smoothstep(lerp(0.550000012, 0.219999999, s121e), 1.0, s1210);
float s1223 = smoothstep(0.289999992, 0.50999999, abs((s120f - 0.5)));
float s142e = {0};
if ((s1214 > 0.5))
{
(s142e = (0.460000008 + (0.540000021 * s121a)));
}
else
{
(s142e = (0.660000026 + (0.340000004 * s121a)));
}
float s1224 = (clamp((((lerp(s142e, (1.0 - (0.460000008 * ((0.349999994 * s121a) + (0.649999976 * s121d)))), s1217) - s1210) / s1221) + 0.5), 0.0, 1.0) * clamp((((s1210 - (lerp(lerp(0.159999996, 0.0700000003, s121e), 0.300000012, ((step(1.5, s1211) * step(s1211, 2.5)) * step(0.5, s1215))) * s121b)) / s1221) + 0.5), 0.0, 1.0));
float s142f = {0};
if ((s1215 < 0.5))
{
(s142f = 0.620000005);
}
else
{
float s1430 = {0};
bool s1431 = (s1211 > 1.5);
if (s1431)
{
(s1431 = (s1211 < 2.5));
}
if (s1431)
{
(s1430 = 0.340000004);
}
else
{
(s1430 = 0.540000021);
}
(s142f = s1430);
}
float s1225 = (s142f - ((lerp(0.460000008, 0.219999999, (step(1.5, s1211) * step(s1211, 2.5))) * max(max(s1222, (s1223 * smoothstep(0.119999997, 0.5, s1210))), ((s1217 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s1210)))) * (0.349999994 + lerp(s121b, ((s121d * 0.600000024) + (s121b * 0.600000024)), s1217))));
float s1226 = (((s1225 - abs((frac(s1218) - 0.5))) / s121c) + 0.5);
(s1224 *= lerp(lerp(1.0, min(1.0, (2.0 * s1225)), s116b), clamp(s1226, 0.0, 1.0), s121f));
if ((s1224 < 0.119999997))
{
discard;
}
(s1068 = smoothstep(0.119999997, 0.75, s1224));
}
float s1432 = {0};
bool s1433 = (s1211 > 1.5);
if (s1433)
{
(s1433 = (s1211 < 2.5));
}
if (s1433)
{
(s1432 = 0.720000029);
}
else
{
float s1434 = {0};
if ((s1215 < 0.5))
{
(s1434 = 0.74000001);
}
else
{
(s1434 = 0.360000014);
}
(s1432 = s1434);
}
float s1435 = {0};
if ((s1212 > 2.5))
{
(s1435 = 1.20000005);
}
else
{
float s1436 = {0};
if ((s1212 > 1.5))
{
(s1436 = 0.720000029);
}
else
{
(s1436 = 1.0);
}
(s1435 = s1436);
}
float s14f8 = (abs((frac(s1218) - 0.5)) * 2.0);
(s1169 = ((((((s1213 * lerp(lerp(s1432, 0.899999976, s121e), 1.0, smoothstep(0.0, 0.419999987, s1210))) * lerp(1.0, (0.620000005 + (0.75999999 * s121a)), (0.25 + (0.75 * s121f)))) * lerp(1.0, (0.74000001 + (0.519999981 * s121d)), (s1217 * (0.400000006 + (0.600000024 * s116b))))) * (1.0 - ((0.300000012 * s121f) * (s14f8 * s14f8)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s1218 * 0.449999988) * 11.0) / s1216) + s120e), (s1210 * 9.0)))))) * s1435));
(s1169 += ((s1213 * 0.100000001) * smoothstep(0.550000012, 1.0, s1210)));
float s1437 = {0};
bool s1438 = (s1212 > 1.5);
if (s1438)
{
(s1438 = (s1212 < 2.5));
}
if (s1438)
{
(s1437 = 0.449999988);
}
else
{
(s1437 = 1.0);
}
(s1067 = ((s1437 * smoothstep(0.0199999996, 0.300000012, s1210)) * (0.600000024 + (0.800000012 * s121a))));
(sc9d = 0.680000007);
{
float s1227 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s1227 > 0.00999999978))
{
float s1439 = {0};
bool s143a = (s1211 > 1.5);
if (s143a)
{
(s143a = (s1211 < 2.5));
}
if (s143a)
{
(s1439 = 1.0);
}
else
{
(s1439 = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s1228 = ((s1439 * s1227) * smoothstep(0.300000012, 0.949999988, ((s1210 + (0.5 * (s121a - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s1169 = lerp(s1169, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s1228)));
(s1067 *= (1.0 - s1228));
}
}
(sc9f = lerp(lerp(0.449999988, 0.949999988, s121e), 1.0, smoothstep(0.0, 0.5, s1210)));
float3 s1229 = f_fibraCapelli(s120f, s1210, s120e, s121f, s1214, s1216);
(s1169 *= (s1229.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s1210)), s116b)));
if ((s1211 == 2.0))
{
float s122a = smoothstep(0.200000003, 0.699999988, dot(s1213, float3(0.213, 0.714999974, 0.0719999969)));
float s122b = max(s1169.x, max(s1169.y, s1169.z));
float s122c = smoothstep(0.0199999996, 0.300000012, s1210);
float s122d = smoothstep(0.579999983, 0.980000019, s1210);
(s1169 *= lerp(1.0, ((0.779999971 + (0.219999999 * s122c)) / (1.0 + (0.670000017 * max(0.0, (s122b - 0.400000006))))), s116b));
(s1067 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s122a) * (1.0 - (0.419999987 * s122d))), s116b));
(sc9d += (0.0799999982 * s116b));
(s1068 *= lerp(1.0, ((0.600000024 + (0.400000006 * s122c)) * (1.0 - (0.319999993 * s122d))), s116b));
}
bool s143b = (s1212 > 3.5);
if (s143b)
{
(s143b = (s1211 == 1.0));
}
if (s143b)
{
(s1169 *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s1210)));
(sc9d = 0.75999999);
(s1067 *= 0.25999999);
}
bool s143f = (s1211 > 0.5);
if (s143f)
{
(s143f = (s1211 < 2.5));
}
bool s143e = s143f;
if (s143e)
{
(s143e = (s1212 < 3.5));
}
bool s143d = s143e;
if (s143d)
{
(s143d = (f_grezza(53.0).y > 0.5));
}
bool s143c = s143d;
if (s143c)
{
(s143c = (f_grezza(54.0).w > 0.5));
}
if (s143c)
{
float s122e = f_onde(vec2_ctor(((s1218 * 0.419999987) + (s120e * 3.0)), ((s1210 * 2.20000005) + s120e)));
(s1169 *= lerp(0.620000005, lerp(0.340000004, 0.600000024, smoothstep(0.25, 0.75, s122e)), s116b));
(sc9d = lerp(sc9d, 0.360000014, 0.850000024));
(s1067 *= (1.04999995 + ((0.800000012 * smoothstep(0.449999988, 0.800000012, s122e)) * s116b)));
}
(s1065 = vec3_ctor(((frac(s1218) - 0.5) + s1229.y), ((s121a - 0.5) + s1229.z), s121f));
}
}
else
{
if ((s1166 == 6))
{
float3 s122f = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s1230 = f_tinta(0.0);
float s1231 = ((s122f.y * 0.949999988) + ((s122f.x - 0.5) * 1.5));
bool s1440 = (s116a < 14.0);
if (s1440)
{
(s1440 = (s1231 < 0.340000004));
}
if (s1440)
{
discard;
}
{
float s1232 = f_grezza(56.0).w;
bool s1441 = (s1232 > 0.200000003);
if (s1441)
{
(s1441 = (s1232 < 0.5));
}
if (s1441)
{
float s1442 = {0};
if ((s1232 > 0.349999994))
{
(s1442 = 1.24000001);
}
else
{
(s1442 = 1.0);
}
float s1233 = s1442;
float s1234 = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s1233));
if ((abs((_uvRest.y - s1234)) < (0.0329999998 * s1233)))
{
discard;
}
}
bool s1443 = (s1232 > 0.5);
if (s1443)
{
float s1444 = {0};
if ((s1232 > 0.899999976))
{
(s1444 = 1.64999998);
}
else
{
(s1444 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s1443 = (_uvRest.y > s1444));
}
if (s1443)
{
discard;
}
}
{
float s1235 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s1236 = ((f_onde(vec2_ctor((s1235 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s1235 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s122f.x = lerp(s122f.x, clamp(((s122f.x * 0.550000012) + (s1236 * 0.550000012)), 0.0, 1.0), s116b));
}
(s1169 = ((s1230.xyz * ((0.200000003 + ((1.54999995 * s122f.x) * s122f.x)) + (0.150000006 * s122f.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(sc9d = lerp(0.620000005, 0.460000008, s122f.x));
(sca0 = 0.349999994);
(sca2 = ((s122f.x * 0.00219999999) * s116b));
(sc9f *= (0.449999988 + (0.550000012 * s122f.x)));
bool s1445 = (f_grezza(53.0).y > 0.5);
if (s1445)
{
(s1445 = (f_grezza(54.0).w > 0.5));
}
if (s1445)
{
(s1169 *= 0.5);
(sc9d = 0.25999999);
(sca0 = 0.0);
}
}
else
{
float3 s1237 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s1165, 7)))).xyz;
float4 s1238 = f_tinta(0.0);
if (s1167)
{
float3 s1239 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s1238 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s123a = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s1238.xyz = lerp(s1238.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s1239 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s123a)), smoothstep(1.04999995, 0.850000024, (length(((s1239 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s123a)))));
(s1238.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s1239 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s1169 = s1238.xyz);
(sc9d = s1238.w);
bool s123b = (s1165 < 6);
bool s1446 = s1170;
if (s1446)
{
(s1446 = (s1165 < 2));
}
if (s1446)
{
(s1237.y = 0.0);
}
float s1447 = {0};
if ((s1166 == 15))
{
(s1447 = 0.620000005);
}
else
{
(s1447 = 1.0);
}
(sc9c = s1447);
float4 s123c = f_tinta(1.0);
float4 s123d = f_tinta(2.0);
float4 s123e = f_tinta(3.0);
if ((s1166 == 2))
{
bool s1448 = (s1165 == 2);
if (s1448)
{
(s1448 = (_uvUvp.y > 0.977999985));
}
bool s123f = s1448;
bool s144a = (s1165 == 2);
if (s144a)
{
(s144a = (_uvUvp.y > 0.644999981));
}
bool s1449 = s144a;
if (s1449)
{
(s1449 = (!s123f));
}
bool s1240 = s1449;
float s1241 = abs(_uvRest.x);
float2 s144b = {0, 0};
if ((s1165 == 2))
{
float2 s144c = {0, 0};
if (s1240)
{
(s144c = vec2_ctor((atan_emu((((s1241 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s1241) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s1241))));
}
else
{
(s144c = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s144b = s144c);
}
else
{
(s144b = (_uvRest.xy * 11.0));
}
float2 s1242 = s144b;
bool s144d = s123f;
if (s144d)
{
(s144d = (_uvUvp.x > 0.119999997));
}
if (s144d)
{
(s1242 += float2(0.310000002, 0.430000007));
}
float2 s1243 = frac(s1242);
float2 s1244 = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s1243) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s1243));
float2 s1245 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s1243) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s1243));
float s1246 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s116c.x + s116c.y) * 0.219999999))))), s116b);
(s1169 = lerp(s1169, s123c.xyz, ((0.5 * s1244.x) * s1246)));
(s1169 = lerp(s1169, s123c.xyz, ((0.5 * s1244.y) * (1.79999995 - s1246))));
(s1169 = lerp(s1169, s123d.xyz, (0.600000024 * max(s1245.x, s1245.y))));
}
else
{
if ((s1166 == 3))
{
bool s144e = (s1165 == 2);
if (s144e)
{
(s144e = (_uvUvp.y > 0.644999981));
}
bool s1247 = s144e;
float s1248 = abs(_uvRest.x);
float s1249 = ((((s1248 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s144f = {0};
if (s1247)
{
(s144f = lerp(_uvRest.y, (1.42999995 - s1249), smoothstep(0.0, 0.075000003, (s1249 + 0.0120000001))));
}
else
{
(s144f = _uvRest.y);
}
float s124a = s144f;
float s124b = (atan_emu((((s1248 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s1249 * 0.149000004))) * 0.636600018);
float s124c = step(abs((s124a - 1.34000003)), 0.0549999997);
float s124d = (step(abs((s124a - 1.26199996)), 0.00999999978) + step(abs((s124a - 1.41799998)), 0.00999999978));
float s1450 = {0};
if (s1247)
{
(s1450 = (s124b + 0.5));
}
else
{
(s1450 = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s124e = vec2_ctor(s1450, (((s124a - 1.34000003) / 0.109999999) + 0.5));
float s124f = (s124c * f_norve(s124e));
(s124f = max(s124f, (s124d * step(0.5, frac(((s124e.x * 6.0) + (step(0.5, frac((s124a * 100.0))) * 0.5)))))));
float s1451 = {0};
if (s1247)
{
(s1451 = (s124b * 3.0));
}
else
{
(s1451 = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s1250 = (((1.0 - s124c) * step(length((frac(vec2_ctor(s1451, (s124a * 24.0))) - 0.5)), 0.109999999)) * step(s124a, 1.24000001));
(s1169 = lerp(s1169, s123c.xyz, clamp((s124f + s1250), 0.0, 1.0)));
(s1169 = lerp(s1169, s123d.xyz, (s124d * (1.0 - s124f))));
}
else
{
if ((s1166 == 4))
{
float s1251 = (_uvRest.y + (_uvRest.x * 0.550000012));
float s1252 = frac(((s1251 * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s1452 = {0, 0, 0};
if ((s1252 < 0.300000012))
{
(s1452 = s1238.xyz);
}
else
{
float3 s1453 = {0, 0, 0};
if ((s1252 < 0.5))
{
(s1453 = s123c.xyz);
}
else
{
float3 s1454 = {0, 0, 0};
if ((s1252 < 0.620000005))
{
(s1454 = s123d.xyz);
}
else
{
float3 s1455 = {0, 0, 0};
if ((s1252 < 0.800000012))
{
(s1455 = s123e.xyz);
}
else
{
(s1455 = s1238.xyz);
}
(s1454 = s1455);
}
(s1453 = s1454);
}
(s1452 = s1453);
}
(s1169 = s1452);
float s1253 = (step(0.800000012, s1252) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s1169 = lerp(s1169, s123d.xyz, s1253));
}
else
{
if ((s1166 == 12))
{
float2 s1254 = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s1255 = floor(s1254);
float2 s1256 = ((frac(s1254) - 0.5) - ((vec2_ctor(f_caso(s1255), f_caso((s1255 + 9.0))) - 0.5) * 0.5));
float s1257 = length(s1256);
float s1258 = atan_emu(s1256.y, s1256.x);
float s1259 = smoothstep(0.0199999996, -0.0199999996, ((s1257 - 0.200000003) - (0.0599999987 * cos((s1258 * 5.0)))));
(s1169 = lerp(s1169, s123d.xyz, (s1259 * 0.899999976)));
(s1169 = lerp(s1169, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s1257)));
}
else
{
if ((s1166 == 13))
{
float2 s125a = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s125b = ((f_onde(s125a) * 0.699999988) + (f_onde((s125a * 2.29999995)) * 0.300000012));
(s1169 = lerp(s1169, s123c.xyz, smoothstep(0.5, 0.519999981, s125b)));
}
else
{
if ((s1166 == 14))
{
float2 s125c = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s125d = floor(s125c);
float2 s125e = (frac(s125c) - 0.5);
float s125f = length((s125e + ((vec2_ctor(f_caso(s125d), f_caso((s125d + 3.0))) - 0.5) * 0.400000006)));
(s1169 = lerp(s1169, s123c.xyz, ((smoothstep(0.400000006, 0.340000004, s125f) * smoothstep(0.159999996, 0.219999999, s125f)) * step(0.25, (f_caso((s125d + 5.0)) + (0.300000012 * sin((atan_emu(s125e.y, s125e.x) * 3.0))))))));
(s1169 = lerp(s1169, ((s123d.xyz * 0.600000024) + (s1169 * 0.300000012)), smoothstep(0.200000003, 0.140000001, s125f)));
}
else
{
if ((s1166 == 16))
{
(s1169 = lerp(s1169, s123c.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s1456 = s123b;
if (s1456)
{
(s1456 = (s1166 != 5));
}
if (s1456)
{
bool s1260 = (s1165 == 5);
bool s1261 = (s1165 == 2);
bool s145a = (!s1261);
if (s145a)
{
(s145a = (!s1260));
}
bool s1459 = s145a;
if (s1459)
{
(s1459 = (s1166 != 4));
}
bool s1458 = s1459;
if (s1458)
{
(s1458 = (s1166 != 13));
}
bool s1457 = s1458;
if (s1457)
{
(s1457 = (s1166 != 14));
}
if (s1457)
{
(s1169 = lerp(s1169, s123c.xyz, smoothstep(0.400000006, 0.600000024, s1237.x)));
}
if (s1260)
{
(s1066 = f_dirndl(s1169, s123c.xyz, s123e.xyz, s116b));
if ((_uvRest.y > 0.99000001))
{
(sca1.xy = lerp(sca1.xy, float2(0.5, 0.5), 0.800000012));
(sc9f = lerp(sc9f, 1.0, 0.699999988));
}
}
else
{
if ((!s1261))
{
(s1169 = lerp(s1169, s123d.xyz, smoothstep(0.400000006, 0.600000024, s1237.y)));
}
}
bool s145e = s1261;
if (s145e)
{
(s145e = (_uvUvp.y < 0.977999985));
}
bool s145d = s145e;
if (s145d)
{
(s145d = (s123e.w > 0.0199999996));
}
bool s145c = s145d;
if (s145c)
{
(s145c = (_uvRest.y < 1.53999996));
}
bool s145b = s145c;
if (s145b)
{
(s145b = (abs(_uvRest.x) < 0.170000002));
}
if (s145b)
{
float s1262 = abs(_uvRest.x);
float s145f = {0};
if ((_uvRest.z > 0.0))
{
(s145f = 0.0879999995);
}
else
{
(s145f = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s1263 = s145f;
float s1264 = max(fwidth(s1262), 0.00039999999);
float s1265 = smoothstep((0.0175000001 + s1264), (0.0175000001 - s1264), abs((s1262 - s1263)));
float s1266 = max(fwidth(_uvRest.y), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s1265 = max(s1265, (smoothstep((0.0189999994 + s1266), (0.0189999994 - s1266), abs((_uvRest.y - 1.28499997))) * step(s1262, 0.0879999995))));
}
float s1267 = (((smoothstep(0.0144999996, 0.0135000004, abs((s1262 - s1263))) * smoothstep(0.0115, 0.0125000002, abs((s1262 - s1263)))) * s116b) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s1169 = lerp(s1169, ((s123e.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s1267))), s1265));
(sc9d = lerp(sc9d, 0.5, s1265));
(sca2 += (s1265 * 0.00159999996));
}
else
{
bool s1461 = s1261;
if (s1461)
{
(s1461 = (s1166 == 2));
}
bool s1460 = s1461;
if (s1460)
{
(s1460 = (s1237.y > 0.5));
}
if (s1460)
{
(s1169 *= 0.800000012);
}
}
bool s1462 = (s1165 == 1);
if (s1462)
{
(s1462 = (s1237.z > 0.5));
}
if (s1462)
{
(s1169 = (s123c.xyz * 0.699999988));
}
}
bool s1464 = (s1166 == 1);
if ((!s1464))
{
(s1464 = (s1166 == 3));
}
bool s1463 = s1464;
if ((!s1463))
{
bool s1467 = (s1165 == 7);
if (s1467)
{
(s1467 = (s1166 == 0));
}
bool s1466 = s1467;
if (s1466)
{
(s1466 = (_uvChi.x > 34.5));
}
bool s1465 = s1466;
if (s1465)
{
(s1465 = (_uvChi.x < 39.5));
}
(s1463 = s1465);
}
if (s1463)
{
float2 s1268 = (s116c * float2(0.200000003, 0.239999995));
float s1269 = abs((frac(s1268.x) - 0.5));
float s126a = (sqrt(max(0.0, (0.25 - (s1269 * s1269)))) * (0.699999988 + (0.300000012 * sin(((s1268.y + (s1269 * 1.39999998)) * 6.28299999)))));
(sca2 = (((s126a * 0.00159999996) * s116b) * step(float_ctor_int(s1165), 6.0)));
(s1169 *= lerp(1.0, (0.720000029 + (0.620000005 * s126a)), s116b));
(sc9d = 0.920000017);
(sca0 = 0.550000012);
}
else
{
if ((s1166 == 5))
{
float s126b = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s126c = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s1165 < 6))
{
(s1169 = lerp(s1169, s123c.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s1165), 2.0))));
}
(s1169 *= lerp(0.949999988, ((0.5 + (0.550000012 * s126b)) + (0.349999994 * s126c)), ((s116b * 0.600000024) + 0.400000006)));
(sca2 = (((s126b * 0.00200000009) + (s126c * 0.00300000003)) * s116b));
(sc9d = 0.970000029);
(sca0 = 1.0);
(sca1.xy = lerp(sca1.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s1166 == 11))
{
float s126d = ((f_onde((s116c * 0.159999996)) * 0.600000024) + (f_onde((s116c * 0.449999988)) * 0.400000006));
(s1169 *= (0.75 + (0.400000006 * s126d)));
(sca2 = ((s126d * 0.000600000028) * s116b));
(sc9d = (0.620000005 + (0.200000003 * s126d)));
float s1468 = {0};
if ((s1165 == 4))
{
(s1468 = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s1468 = 0.0);
}
float s126e = s1468;
(s1169 *= (1.0 + (0.0 * s126e)));
bool s1469 = (s1165 == 4);
if (s1469)
{
(s1469 = (_uvChi.x == 20.0));
}
if (s1469)
{
f_cuoioGente(s1169, max(fwidth(s116c.x), fwidth(s116c.y)), s116b);
}
}
else
{
if ((s1166 == 17))
{
(sc9d = 0.949999988);
(sca0 = 0.5);
float s126f = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s1169 *= (0.879999995 + (0.200000003 * s126f)));
(sca2 = ((s126f * 0.00039999999) * s116b));
}
else
{
float4 s1270 = f_grezza(59.0);
float s1271 = {0};
float s1272 = step(0.5, s1270.z);
float s1273 = max(fwidth(s116c.x), fwidth(s116c.y));
float s1274 = (1.0 - smoothstep(0.280000001, 0.75, s1273));
float s1275 = (1.0 - smoothstep(1.20000005, 4.0, s1273));
float s1276 = f_onde((s116c * 0.0350000001));
float s1277 = ((f_onde((s116c * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s116c * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s1278 = (1.0 - (abs(((f_onde(((s116c * 0.061999999) + 3.0)) + (0.5 * f_onde((s116c * 0.150000006)))) - 0.75)) * 1.60000002));
float s1279 = sin(((s116c.x + s116c.y) * 3.5999999));
float s127a = max(smoothstep(0.419999987, 0.469999999, abs((frac((s116c.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s116c.y / 6.0)) - 0.5))));
if ((s1166 == 15))
{
(sca2 = ((((0.000479999988 * s1278) * s1275) + (0.000300000014 * f_onde((s116c * 0.219999999)))) * s116b));
(sc9d = (0.620000005 + (0.119999997 * (s1277 - 0.5))));
(sca0 = 0.119999997);
(s1271 = (((0.899999976 + (0.159999996 * s1276)) * (1.0 + ((s1279 * 0.0700000003) * s1274))) * lerp(1.0, (0.899999976 + (0.200000003 * s1277)), s1275)));
}
else
{
(sca2 = ((((lerp((s1279 * 5.99999985e-05), (s127a * 9.99999975e-05), s1272) * s1274) + ((lerp(0.000220000002, 0.000620000006, s1272) * s1278) * s1275)) + (0.000549999997 * f_onde((s116c * float2(0.0500000007, 0.0340000018))))) * s116b));
(s1271 = (((0.899999976 + (0.159999996 * s1276)) * lerp(1.0, (0.800000012 + (0.400000006 * s1277)), (s1275 * 0.800000012))) * (1.0 + (lerp((s1279 * 0.100000001), ((-s127a) * 0.129999995), s1272) * s1274))));
(sc9d = clamp((max(sc9d, lerp(0.819999993, 0.699999988, s1272)) + (0.100000001 * (s1277 - 0.5))), 0.600000024, 0.949999988));
(sca0 = lerp(0.300000012, 0.100000001, s1272));
}
bool s146b = (s1165 < 2);
if (s146b)
{
(s146b = (_uvChi.x == 15.0));
}
bool s146a = s146b;
if (s146a)
{
bool s146c = (s1166 == 0);
if ((!s146c))
{
(s146c = (s1166 == 15));
}
(s146a = s146c);
}
if (s146a)
{
f_giaccaNeve_int(s1169, s1238.xyz, s123c.xyz, s123e.xyz, (int_ctor(((s1270.w * 255.0) + 0.5)) - 1), (s1166 == 15), (s1272 > 0.5), s1273, s116b, s1277, s1278, smoothstep(0.400000006, 0.600000024, s1237.y));
}
bool s146e = (s1165 == 2);
if (s146e)
{
(s146e = (_uvChi.x == 15.0));
}
bool s146d = s146e;
if (s146d)
{
bool s146f = (s1166 == 0);
if ((!s146f))
{
(s146f = (s1166 == 2));
}
(s146d = s146f);
}
if (s146d)
{
float4 s127b = f_grezza(19.0);
int s127c = int_ctor(((s127b.w * 255.0) + 0.5));
if ((_uvUvp.y > 0.977999985))
{
f_collettoGente(s1169, (_uvUvp.x > 0.5), s1273, s116b);
}
else
{
bool s1470 = (s127c > 0);
if (s1470)
{
(s1470 = (s127c < 4));
}
if (s1470)
{
f_camiciaGente_int(s1169, f_lin_float4(s127b), s127c, s1273, s116b, (s123e.w > 0.0199999996));
}
}
}
bool s1472 = (s1165 == 3);
if (s1472)
{
(s1472 = (_uvChi.x == 25.0));
}
bool s1471 = s1472;
if (s1471)
{
bool s1474 = (s1166 == 0);
if ((!s1474))
{
(s1474 = (s1166 == 4));
}
bool s1473 = s1474;
if ((!s1473))
{
(s1473 = (s1166 == 19));
}
(s1471 = s1473);
}
if (s1471)
{
float4 s127d = f_grezza(29.0);
int s1475 = {0};
if ((s1166 == 0))
{
(s1475 = (int_ctor(((s127d.w * 255.0) + 0.5)) - 1));
}
else
{
(s1475 = -1);
}
int s127e = s1475;
if ((s127e < 7))
{
f_calzoniNeve_int(s1169, s1238.xyz, f_lin_float4(s127d), s127e, s1273, s116b, s1277);
}
}
(s1169 *= s1271);
}
}
}
}
if (s1167)
{
float3 s127f = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s1280 = length(((s127f - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s1281 = length(((s127f - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s1282 = max((abs((s127f.x - 0.00899999961)) / 0.00850000046), max((abs((s127f.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s127f.z) / 0.00100000005)));
bool s1476 = (s1280 < 1.0);
if ((!s1476))
{
(s1476 = (s1281 < 1.0));
}
if (s1476)
{
(s1169 = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s1477 = {0};
if ((s1280 < 1.0))
{
(s1477 = 0.0599999987);
}
else
{
(s1477 = 0.319999993);
}
(sc9d = s1477);
(sca2 = 0.0);
(sca0 = 0.0);
}
else
{
if ((s1282 < 1.0))
{
(s1169 = f_lin_float4(f_grezza(39.0)));
(sc9d = 0.300000012);
(sca2 = 0.0);
(sca0 = 0.0);
}
}
}
if ((s1165 == 5))
{
(sca2 += s1066);
}
bool s1478 = s116f;
if (s1478)
{
(s1478 = (_uvCav > -5.0));
}
if (s1478)
{
float s1479 = {0};
if ((_uvChi.x > 45.5))
{
(s1479 = 0.400000006);
}
else
{
(s1479 = 1.0);
}
float s1283 = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s1479, _uvCopre.z);
(sc9f *= lerp(0.349999994, 1.0, s1283));
(s1169 *= lerp(0.550000012, 1.0, s1283));
}
bool s147a = s116f;
if (s147a)
{
(s147a = (s116b > 0.00999999978));
}
if (s147a)
{
(sca2 += f_cappuccio(s1169, (_uvChi.x - 45.0), (s1166 == 15), s116b));
}
bool s147e = (_uvChi.x >= 15.0);
if (s147e)
{
(s147e = (_uvChi.x <= 25.0));
}
bool s147d = s147e;
if ((!s147d))
{
(s147d = (_uvChi.x == 45.0));
}
bool s147c = s147d;
if (s147c)
{
(s147c = (s1165 < 6));
}
bool s147b = s147c;
if (s147b)
{
(s147b = (s1166 != 5));
}
if (s147b)
{
float s147f = {0};
if ((_uvChi.x == 25.0))
{
(s147f = 0.850000024);
}
else
{
(s147f = 0.800000012);
}
float s1284 = s147f;
float s1480 = {0};
if ((s1166 == 15))
{
(s1480 = 0.720000029);
}
else
{
(s1480 = s1284);
}
(sc9d = max(sc9d, s1480));
}
if ((s1166 == 19))
{
float3 s1285 = (s123d.xyz * (0.879999995 + (0.219999999 * f_onde((s116c * 0.5)))));
float s1286 = abs(_uvRest.x);
float s1287 = _uvRest.y;
bool s1481 = (s1165 != 13);
if (s1481)
{
(s1481 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s1481)
{
(s1169 = f_mimeticaGente(s1169, s123c.xyz));
}
bool s1482 = (s1165 == 0);
if (s1482)
{
(s1482 = (_uvCav < 1.01999998));
}
if (s1482)
{
bool s1288 = (_uvUvp.y > 0.644999981);
bool s1483 = (_uvRest.z > 0.0);
if (s1483)
{
(s1483 = (!s1288));
}
bool s1289 = s1483;
float s128a = ((((s1286 - 0.209999993) * 0.694999993) - ((s1287 - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s1484 = {0};
if (s1288)
{
(s1484 = (0.075000003 - s128a));
}
else
{
(s1484 = -1.0);
}
float s128b = s1484;
float s1485 = {0};
if (s1288)
{
(s1485 = abs((s128a - 0.204999998)));
}
else
{
(s1485 = abs((s1287 - 1.27499998)));
}
float s128c = s1485;
float s128d = max(fwidth(s128b), 0.000300000014);
float s128e = max(fwidth(s128c), 0.000300000014);
(s1169 = lerp(s1169, (s123c.xyz * (0.899999976 + (0.159999996 * f_onde((s116c * 0.0350000001))))), smoothstep((-s128d), s128d, s128b)));
bool s1486 = (!s1288);
if (s1486)
{
(s1486 = (s1287 < 1.24000001));
}
if (s1486)
{
float s128f = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s1169 = lerp(s1169, s123c.xyz, (smoothstep(s128d, (-s128d), s128f) * step(0.100000001, s1286))));
}
(s1169 = lerp(s1169, s1285, smoothstep((0.00319999992 + s128d), (0.00319999992 - s128d), abs(s128b))));
(sca2 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s128b))) * s116b));
(s1169 = lerp(s1169, s1285, smoothstep((0.0199999996 + s128e), (0.0199999996 - s128e), s128c)));
float s1290 = smoothstep((0.00499999989 + s128e), (0.00499999989 - s128e), abs((s128c - 0.0274999999)));
(s1169 = lerp(s1169, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s116c.x + s116c.y) * 0.5)))))), s1290));
(sc9d = lerp(sc9d, 0.340000004, s1290));
(sc9c *= (1.0 - s1290));
(sca0 *= (1.0 - s1290));
float s1291 = abs((s128c - 0.0170000009));
float s1292 = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s128e), s1291));
float s1293 = (1.0 - smoothstep(0.000699999975, 0.00300000003, s128e));
float s1294 = ((s1292 * s1293) * step(0.370000005, frac((s116c.x / 3.79999995))));
(sca2 += (((0.000520000001 * s1294) - (0.000300000014 * s1292)) * s116b));
(s1169 = ((s1169 * (1.0 - ((0.319999993 * s1292) * s1293))) + (s1294 * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s1289)
{
float2 s1295 = vec2_ctor((s1286 - 0.112000003), (s1287 - 1.21200001));
float2 s1296 = (abs(s1295) - float2(0.0460000001, 0.0209999997));
float2 s1297 = (abs(vec2_ctor((s1286 - 0.118000001), (s1287 - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s1298 = min(abs(max(s1296.x, s1296.y)), abs(max(s1297.x, s1297.y)));
float s1299 = min(max(s1296.x, s1296.y), max(s1297.x, s1297.y));
(s1169 *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s1298))));
(sca2 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s1299)) * s116b));
(s1169 = lerp(s1169, ((s1169 * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s1299 + 0.00449999981))) * step(0.400000006, frac(((s116c.x + s116c.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max(fwidth(s116c.x), fwidth(s116c.y)))))));
float2 s129a = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s129b = max(abs(s129a.x), abs(s129a.y));
float s129c = max(fwidth(s129a.x), fwidth(s129a.y));
if ((s129b < 1.10000002))
{
int s129d = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s129e = (s123c.xyz * 0.600000024);
float s129f = (((s129a.y - 0.620000005) + (abs(s129a.x) * 0.419999987)) / -0.340000004);
float s12a0 = (((step(0.0, s129f) * step(s129f, float_ctor_int(s129d))) * step(abs(s129a.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s129f) - 0.419999987))));
(s129e = lerp(s129e, float3(0.74000001, 0.75, 0.769999981), s12a0));
(s129e = lerp(s129e, s1285, smoothstep((0.860000014 - s129c), 0.860000014, s129b)));
(s1169 = lerp(s1169, s129e, smoothstep((1.0 + s129c), (1.0 - s129c), s129b)));
(sca2 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s129b)) * s116b));
}
}
bool s1487 = s1288;
if (s1487)
{
(s1487 = ((((s1286 - 0.209999993) * 0.703000009) + ((s1287 - 1.42799997) * 0.694999993)) > 0.0));
}
if (s1487)
{
float2 s12a1 = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s128a)), float2(0.0, -0.129999995), 0.519999981);
float s12a2 = smoothstep(0.25, 0.75, s12a1.x);
(s1169 = lerp(s1169, float3(0.779999971, 0.790000021, 0.800000012), s12a2));
(s1169 = lerp(s1169, s1285, (smoothstep(0.25, 0.75, s12a1.y) * (1.0 - s12a2))));
}
}
else
{
bool s1488 = (s1165 == 3);
if (s1488)
{
(s1488 = (_uvCav < 1.01999998));
}
if (s1488)
{
float s12a3 = abs((_uvRest.z + 0.0120000001));
float s12a4 = max(fwidth(s12a3), 0.000300000014);
float s12a5 = (smoothstep(0.0219999999, 0.0, (abs((s1287 - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s1169 = lerp(s1169, (s123c.xyz * 0.800000012), (s12a5 * 0.800000012)));
(s1169 = lerp(s1169, s1285, (smoothstep((0.0209999997 + s12a4), (0.0209999997 - s12a4), s12a3) * step(0.129999995, s1286))));
}
}
bool s148a = (s1165 == 0);
if ((!s148a))
{
(s148a = (s1165 == 3));
}
bool s1489 = s148a;
if (s1489)
{
(s1489 = (_uvCav < 1.01999998));
}
if (s1489)
{
f_divisaGente_int(s1169, s1165, max(fwidth(s116c.x), fwidth(s116c.y)), s116b);
}
}
if ((abs((sd33.x - 4.4000001)) < 20.0))
{
f_cuciVera(s1169, sd33.x, sd33.y, sd33.z, sd33.w);
}
bool s148d = (s1165 == 0);
if ((!s148d))
{
(s148d = (s1165 == 1));
}
bool s148c = s148d;
if ((!s148c))
{
(s148c = (s1165 == 3));
}
bool s148b = s148c;
if (s148b)
{
bool s148f = (s1166 == 0);
if ((!s148f))
{
(s148f = (s1166 == 15));
}
bool s148e = s148f;
if ((!s148e))
{
(s148e = (s1166 == 19));
}
(s148b = s148e);
}
if (s148b)
{
int4 s12a6 = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s12a6.x > 0))
{
int s12a7 = (s12a6.x - 1);
float2 s12a8 = {0.0, 0.0};
float s12a9 = step(0.0, _uvRest.z);
float s12aa = abs(_uvRest.x);
if ((s1166 != 19))
{
if ((s1165 < 3))
{
float2 s1490 = {0, 0};
if ((s12aa > 0.234999999))
{
(s1490 = float2(0.0, 0.0));
}
else
{
float2 s1491 = {0, 0};
if ((s12a9 > 0.5))
{
float s1492 = {0};
if ((s1166 == 15))
{
(s1492 = 1.37600005);
}
else
{
(s1492 = 1.35099995);
}
(s1491 = f_scritta_int(s12a7, _uvRest.xy, vec2_ctor(0.0790000036, s1492), 0.115999997));
}
else
{
float2 s1493 = {0, 0};
if ((s12a6.y > 0))
{
float2 s1494 = {0, 0};
if ((s12a6.y > 2))
{
(s1494 = float2(0.0, 1.36000001));
}
else
{
float2 s1495 = {0, 0};
if ((s12a6.y > 1))
{
(s1495 = float2(0.0, 1.20500004));
}
else
{
(s1495 = float2(0.0, 1.41499996));
}
(s1494 = s1495);
}
float s1496 = {0};
if ((s12a6.y > 2))
{
(s1496 = 0.400000006);
}
else
{
(s1496 = 0.239999995);
}
(s1493 = f_scritta_int(s12a7, vec2_ctor((-_uvRest.x), _uvRest.y), s1494, s1496));
}
else
{
(s1493 = float2(0.0, 0.0));
}
(s1491 = s1493);
}
(s1490 = s1491);
}
(s12a8 = s1490);
}
else
{
if ((s12a9 > 0.5))
{
(s12a8 = f_scritta_int(s12a7, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s1165 == 0))
{
float2 s1497 = {0, 0};
if ((s12aa > 0.234999999))
{
(s1497 = float2(0.0, 0.0));
}
else
{
float2 s1498 = {0, 0};
if ((s12a9 > 0.5))
{
(s1498 = f_scritta_int(s12a7, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s1498 = f_scritta_int(s12a7, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s1497 = s1498);
}
(s12a8 = s1497);
}
}
float s1499 = {0};
if ((s1165 < 2))
{
(s1499 = smoothstep(0.400000006, 0.600000024, s1237.x));
}
else
{
(s1499 = 0.0);
}
float s12ab = dot(lerp(s1238.xyz, s123c.xyz, s1499), float3(0.300000012, 0.550000012, 0.150000006));
float3 s149a = {0, 0, 0};
bool s149b = (s1166 == 19);
if ((!s149b))
{
(s149b = (s12ab < 0.219999999));
}
if (s149b)
{
(s149a = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s149a = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s12ac = s149a;
float s12ad = smoothstep(0.25, 0.75, s12a8.x);
(s1169 = lerp(s1169, s12ac, s12ad));
float3 s149c = {0, 0, 0};
if ((s1166 == 19))
{
(s149c = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s149c = s12ac);
}
(s1169 = lerp(s1169, s149c, (smoothstep(0.25, 0.75, s12a8.y) * (1.0 - s12ad))));
(sc9d = lerp(sc9d, 0.419999987, s12ad));
(sc9c *= (1.0 - (0.649999976 * s12ad)));
(sca2 += ((s12ad * 0.000300000014) * s116b));
}
}
if (s1170)
{
float s12ae = clamp(_uvCav, 0.0, 1.0);
float s12af = clamp((-_uvCav), 0.0, 1.0);
float s12b0 = dot(s1169, float3(0.300000012, 0.550000012, 0.150000006));
(s1169 = lerp(s1169, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s12b0), s1169, 1.03999996)) * 0.699999988), (s12ae * 0.75)));
(s1169 = lerp(s1169, ((lerp(vec3_ctor(s12b0), s1169, 0.860000014) * 1.13) + 0.00600000005), (s12af * 0.699999988)));
(sc9f *= (1.0 - (0.449999988 * s12ae)));
bool s149d = (s1165 == 0);
if ((!s149d))
{
(s149d = (s1165 == 3));
}
if (s149d)
{
float2 s149e = {0, 0};
if ((s1165 == 0))
{
(s149e = float2(57.0, 1222.0));
}
else
{
(s149e = float2(52.0, -99.0));
}
float2 s12b1 = s149e;
float s12b2 = min(min(abs((s116c.y - s12b1.x)), abs(((s116c.y - s12b1.x) - 5.0))), min(abs((s116c.y - s12b1.y)), abs(((s116c.y - s12b1.y) + 5.0))));
float s12b3 = max(fwidth(s116c.y), 0.00100000005);
float s12b4 = ((smoothstep((0.75 + (s12b3 * 0.5)), 0.349999994, s12b2) * step(0.360000014, frac((s116c.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s12b3, fwidth(s116c.x)))));
(s1169 = lerp(s1169, ((s1169 * 1.5) + 0.0199999996), (s12b4 * 0.800000012)));
(sca2 -= ((smoothstep(2.4000001, 0.400000006, s12b2) * 0.000349999988) * s116b));
}
if ((_uvCav > 1.04999995))
{
(s1169 = lerp(s1169, ((lerp(vec3_ctor(s12b0), s1169, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(sc9d = 0.699999988);
}
}
(s123b = true);
}
}
}
}
}
}
}
bool s14a0 = (s1165 == 13);
if (s14a0)
{
(s14a0 = (_uvChi.x > 24.5));
}
bool s149f = s14a0;
if (s149f)
{
(s149f = (_uvChi.x < 28.5));
}
bool s12b5 = s149f;
bool s14a1 = (s1166 != 5);
if (s14a1)
{
bool s14a3 = s1168;
if (s14a3)
{
(s14a3 = (s1165 < 6));
}
bool s14a2 = s14a3;
if ((!s14a2))
{
bool s14a5 = s12b5;
if (s14a5)
{
(s14a5 = (sc9e < 0.100000001));
}
bool s14a4 = s14a5;
if (s14a4)
{
(s14a4 = (s1166 != 20));
}
(s14a2 = s14a4);
}
(s14a1 = s14a2);
}
if (s14a1)
{
float s12b6 = (1.0 - smoothstep(20.0, 38.0, s116a));
if ((s12b6 > 0.00999999978))
{
int s14a6 = {0};
if (s12b5)
{
(s14a6 = 3);
}
else
{
(s14a6 = s1165);
}
float s14a7 = {0};
if (s12b5)
{
(s14a7 = 1.0);
}
else
{
float s14a8 = {0};
if ((s1166 == 15))
{
(s14a8 = 1.79999995);
}
else
{
float s14a9 = {0};
if ((s1165 == 2))
{
(s14a9 = 1.39999998);
}
else
{
(s14a9 = 1.0);
}
(s14a8 = s14a9);
}
(s14a7 = s14a8);
}
float s12b7 = f_viva_int(s14a6, s14a7);
(sca2 += (s12b7 * s12b6));
float s14aa = {0};
if (s12b5)
{
(s14aa = clamp((((-s12b7) * s12b6) * 170.0), 0.0, 1.0));
}
else
{
(s14aa = (clamp(((-s12b7) * 170.0), 0.0, 1.0) * s12b6));
}
float s12b8 = s14aa;
(s1169 *= (1.0 - (0.300000012 * s12b8)));
(sc9f *= (1.0 - (0.400000006 * s12b8)));
}
}
bool s14ac = s1168;
if (s14ac)
{
(s14ac = (s1165 < 6));
}
bool s14ab = s14ac;
if (s14ab)
{
(s14ab = (s1165 != 2));
}
if (s14ab)
{
float s12b9 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s1169 = lerp(s1169, ((s1169 * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s12b9 * (0.349999994 + (0.400000006 * f_onde((s116c * 0.0299999993)))))));
}
bool s14b2 = (_uvChi.x > 14.5);
if (s14b2)
{
(s14b2 = (_uvChi.x < 29.5));
}
bool s14b1 = s14b2;
if ((!s14b1))
{
bool s14b3 = (_uvChi.x > 44.5);
if (s14b3)
{
(s14b3 = (_uvChi.x < 49.5));
}
(s14b1 = s14b3);
}
bool s14b0 = s14b1;
if (s14b0)
{
(s14b0 = (sc9e < 0.100000001));
}
bool s14af = s14b0;
if (s14af)
{
bool s14b5 = (s1165 < 6);
if ((!s14b5))
{
(s14b5 = (s1165 == 13));
}
bool s14b4 = s14b5;
if ((!s14b4))
{
(s14b4 = (s1165 == 7));
}
(s14af = s14b4);
}
bool s14ae = s14af;
if (s14ae)
{
(s14ae = (s1166 != 5));
}
bool s14ad = s14ae;
if (s14ad)
{
(s14ad = (s1166 != 20));
}
if (s14ad)
{
bool s12ba = ((s1165 == 3) || s12b5);
float s12bb = (1.0 - smoothstep(20.0, 38.0, s116a));
bool s14b6 = s12ba;
if (s14b6)
{
(s14b6 = (!s1170));
}
if (s14b6)
{
float s12bc = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s12bd = vec2_ctor(((0.0879999995 + (0.0289999992 * s12bc)) - abs(_uvRest.x)), _uvRest.z);
float s12be = (0.238999993 + (0.0670000017 * clamp((((s12bd.x / (length(s12bd) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s12bf = max(fwidth(_uvRest.y), 0.00079999998);
(s1169 = lerp(s1169, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s12be + s12bf), (s12be - s12bf), _uvRest.y) * smoothstep((0.152999997 - s12bf), (0.152999997 + s12bf), _uvRest.y))));
}
bool s14b7 = (s12bb > 0.00999999978);
if (s14b7)
{
bool s14b8 = s12ba;
if ((!s14b8))
{
bool s14ba = (s1165 < 2);
if (s14ba)
{
(s14ba = (s1166 == 0));
}
bool s14b9 = s14ba;
if (s14b9)
{
(s14b9 = (!s1170));
}
(s14b8 = s14b9);
}
(s14b7 = s14b8);
}
if (s14b7)
{
float s14bb = {0};
if (s12ba)
{
float s14bc = {0};
if (s1170)
{
(s14bc = 0.159999996);
}
else
{
float s14bd = {0};
if ((s1165 == 13))
{
(s14bd = 0.75);
}
else
{
(s14bd = 1.0);
}
(s14bc = s14bd);
}
(s14bb = (f_cadeCalzone(_uvRest) * s14bc));
}
else
{
(s14bb = f_cadeGiacca(_uvRest));
}
float s12c0 = (s14bb * s12bb);
float s12c1 = clamp(((-s12c0) * 200.0), 0.0, 1.0);
(sca2 += s12c0);
(s1169 *= ((1.0 - (0.340000004 * s12c1)) + (0.100000001 * clamp((s12c0 * 300.0), 0.0, 1.0))));
(sc9f *= (1.0 - (0.349999994 * s12c1)));
}
bool s14be = s1170;
if (s14be)
{
(s14be = (_uvCav < 1.01999998));
}
if (s14be)
{
float s12c2 = max(s1169.x, max(s1169.y, s1169.z));
float s12c3 = (1.0 - smoothstep(0.0399999991, 0.25999999, s12c2));
(s1169 = ((s1169 * (1.0 + ((0.899999976 * s12c3) * max(0.0, (-_uvCav))))) + ((s12c3 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(sca0 = lerp(sca0, max(sca0, 0.550000012), s12c3));
}
if (s116e)
{
f_elastico(s1169);
}
(s1169 = f_telaVera(s1169));
}
bool s14bf = (s1166 >= 7);
if (s14bf)
{
(s14bf = (s1166 <= 9));
}
if (s14bf)
{
(s1169 = lerp(s1169, vec3_ctor(dot(s1169, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s14c1 = (_uvBianca > 0.00999999978);
if (s14c1)
{
bool s14c2 = (s1166 >= 7);
if (s14c2)
{
(s14c2 = (s1166 <= 9));
}
(s14c1 = (!s14c2));
}
bool s14c0 = s14c1;
if (s14c0)
{
bool s14c3 = (_uvCopre.x > 0.5);
if (s14c3)
{
bool s14c4 = (s1166 == 20);
if ((!s14c4))
{
(s14c4 = (s1166 == 6));
}
(s14c3 = s14c4);
}
(s14c0 = (!s14c3));
}
if (s14c0)
{
float3 s12c4 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12c5 = dot(normalize(_uvNormal), s12c4);
float s12c6 = smoothstep(0.119999997, 0.879999995, s12c5);
float s12c7 = (1.0 - smoothstep(10.0, 34.0, s116a));
float3 s14c5 = {0, 0, 0};
bool s14c6 = (_uvChi.x > 44.5);
if (s14c6)
{
(s14c6 = (_uvChi.x < 49.5));
}
if (s14c6)
{
(s14c5 = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s14c5 = _uvRest);
}
float3 s12c8 = s14c5;
float s12c9 = f_grumi(((s12c8 * 30.0) + (_uvChi.y * 7.0)));
float s12ca = f_grumi(((s12c8 * 85.0) + 3.0));
float s14c7 = {0};
if ((s12c7 > 0.00999999978))
{
(s14c7 = f_grumi((s12c8 * 420.0)));
}
else
{
(s14c7 = 0.5);
}
float s12cb = s14c7;
float s12cc = ((((_uvBianca * 1.54999995) * s12c6) - 0.159999996) - (0.800000012 * ((s12c9 * 0.579999983) + (s12ca * 0.419999987))));
float s12cd = smoothstep(-0.0120000001, 0.0850000009, s12cc);
float s14c8 = {0};
if ((s12c7 < 0.00999999978))
{
(s14c8 = 0.0);
}
else
{
(s14c8 = ((max(f_fiocco(((s12c8 * 95.0) + (s12ca * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s12c5))), (0.800000012 * f_fiocco(((s12c8 * 170.0) + s12c9), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s12c5))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s12c7));
}
float s12ce = s14c8;
(s12cd = max(s12cd, (s12ce * 0.899999976)));
if ((s1166 == 20))
{
(s12cd *= 0.75);
}
(s1169 = lerp(s1169, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s12cb))), (s12cd * 0.970000029)));
(sca2 = lerp(sca2, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s12cc)) + ((0.00109999999 * s12ca) * step(0.0, s12cc))) + (s12ce * 0.000899999985)) + (s12cb * 0.000250000012)) * s12c7), s12cd));
(sca1 = lerp(sca1, float3(0.5, 0.5, 1.0), s12cd));
(sc9d = lerp(sc9d, 0.860000014, s12cd));
(sc9f = lerp(sc9f, 1.0, s12cd));
(sca0 *= (1.0 - s12cd));
(sc9e *= (1.0 - s12cd));
}
(s1169 *= lerp(1.0, sc9f, 0.349999994));
(s1161.xyz = s1169);
(s1161.w = s1068);
float s12cf = clamp(sc9d, 0.0500000007, 1.0);
float s12d0 = sc9e;
float s14c9 = {0};
if (gl_FrontFacing)
{
(s14c9 = 1.0);
}
else
{
(s14c9 = -1.0);
}
float s12d1 = s14c9;
float3 s12d2 = normalize(_uvNormal);
(s12d2 *= s12d1);
float3 s12d3 = s12d2;
bool s14ce = (_uvChi.x > 24.5);
if (s14ce)
{
(s14ce = (_uvChi.x < 29.5));
}
bool s14cd = s14ce;
if (s14cd)
{
(s14cd = (_uvRest.z < 0.00999999978));
}
bool s14cc = s14cd;
if (s14cc)
{
(s14cc = (_uvRest.y > 0.600000024));
}
bool s14cb = s14cc;
if (s14cb)
{
(s14cb = (_uvRest.y < 0.899999976));
}
bool s14ca = s14cb;
if (s14ca)
{
(s14ca = (abs(_uvRest.x) < 0.119999997));
}
if (s14ca)
{
(s12d2 *= s12d1);
}
{
float2 s12d4 = ((sca1.xy * 2.0) - 1.0);
float3x3 s12d5 = f_getTangentFrame((-_uvViewPosition), s12d2, _uvUvp);
(s12d2 = normalize(mul(transpose(s12d5), vec3_ctor((s12d4 * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s116a))), sqrt(max(0.0500000007, (1.0 - dot(s12d4, s12d4))))))));
if ((s1166 == 20))
{
if ((!gl_FrontFacing))
{
(s12d2 = (-s12d2));
}
(s12d2 = normalize((s12d2 + (((s12d5[0] * s1065.x) * 0.899999976) * s1065.z))));
float3 s12d6 = s12d5[1];
float s12d7 = (s1065.y * 0.180000007);
(s1065 = normalize(((s12d6 + (s12d2 * s12d7)) + 9.99999975e-06)));
}
if ((sca2 != 0.0))
{
float3 s12d8 = ddx((-_uvViewPosition));
float3 s12d9 = ddy((-_uvViewPosition));
float3 s12da = cross(s12d9, s12d2);
float3 s12db = cross(s12d2, s12d8);
float s12dc = dot(s12d8, s12da);
float3 s12dd = (sign(s12dc) * ((ddx(sca2) * s12da) + (ddy(sca2) * s12db)));
(s12d2 = normalize(((abs(s12dc) * s12d2) + (clamp(s12dd, (-abs(s12dc)), abs(s12dc)) * 1.0))));
}
}
(s1163 += ((((s1161.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s12d2, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
_sPhysicalMaterial_0 s12de = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s12de._udiffuseColor = s1161.xyz);
(s12de._udiffuseContribution = (s1161.xyz * (1.0 - s12d0)));
(s12de._umetalness = s12d0);
float3 s12df = max(abs(ddx(s12d3)), abs(ddy(s12d3)));
float s12e0 = max(max(s12df.x, s12df.y), s12df.z);
(s12de._uroughness = max(s12cf, 0.0450000018));
(s12de._uroughness += s12e0);
(s12de._uroughness = min(s12de._uroughness, 1.0));
(s12de._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s12de._uspecularColorBlended = lerp(s12de._uspecularColor, s1161.xyz, s12d0));
(s12de._uspecularF90 = 1.0);
float3 s12e1 = (-_uvViewPosition);
float3 s12e2 = s12d2;
float3 s14cf = {0, 0, 0};
if (_uisOrthographic)
{
(s14cf = float3(0.0, 0.0, 1.0));
}
else
{
(s14cf = normalize(_uvViewPosition));
}
float3 s12e3 = s14cf;
float3 s12e4 = {0.0, 0.0, 0.0};
float s12e5 = clamp(dot(s12e2, s12e3), 0.0, 1.0);
(s12de._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s12de._uroughness, s12e5), 0.0).xy);
float s12e6 = (s12de._udfg.x + s12de._udfg.y);
(s12de._umultiScatteringCompensation = (1.0 + (s12de._uspecularColorBlended * ((1.0 / s12e6) - 1.0))));
_sIncidentLight_0 s12e7 = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s12e8 = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s12e9 = {0, 0, 0, 0, 0, 0};
(s12e8 = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s12e8, s12e7);
(s12e9 = _udirectionalLightShadows[0]);
float s14d0 = {0};
if ((s12e7._uvisible && _ureceiveShadow))
{
(s14d0 = f_getShadow_float4(_udirectionalShadowMap[0], s12e9._ushadowMapSize, s12e9._ushadowIntensity, s12e9._ushadowBias, s12e9._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
else
{
(s14d0 = 1.0);
}
(s12e7._ucolor *= s14d0);
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s12e7, s12e1, s12e2, s12e3, s12e4, s12de, s1162);
float3 s12ea = f_getAmbientLightIrradiance(_uambientLightColor);
(s12ea += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s12e2));
float3 s12eb = s12e2;
float3 s12ec = f_getIndirectLightRadiance(reflect((-s12e3), s12eb), s12eb, s12de._uroughness);
float3 s12ed = {0.0, 0.0, 0.0};
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s12ea, s12e1, s12e2, s12e3, s12e4, s12de, s1162);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s12ec, s12ed, s12e1, s12e2, s12e3, s12e4, s12de, s1162);
f_luceStoffa__sReflectedLight_0(s1162, s12d2, _uvViewPosition, sc9c, s12cf, sca0);
(s1162._uindirectDiffuse *= sc9f);
(s1162._uindirectSpecular *= (sc9f * sc9f));
bool s14d3 = (s1166 == 8);
if (s14d3)
{
(s14d3 = (_uvUvp.x > 0.200000003));
}
bool s14d2 = s14d3;
if (s14d2)
{
(s14d2 = (_uvUvp.y > 0.870000005));
}
bool s14d1 = s14d2;
if (s14d1)
{
(s14d1 = (s116a < 5.0));
}
if (s14d1)
{
float3 s12ee = normalize(_uvViewPosition);
float s12ef = dot(s12d2, normalize((s12ee + float3(-0.360000014, 0.340000004, 0.819999993))));
float s12f0 = dot(s12d2, normalize((s12ee + float3(0.180000007, -0.349999994, 0.910000026))));
float s12f1 = ((1.0 - smoothstep(1.79999995, 5.0, s116a)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s12f2 = clamp((dot((s1162._uindirectDiffuse + s1162._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s1161.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s1162._uindirectSpecular += ((s12f1 * s12f2) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s12ef)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s12f0)))));
}
bool s14d4 = (s1166 == 20);
if (s14d4)
{
(s14d4 = (s1067 > 0.0));
}
if (s14d4)
{
float3 s12f3 = normalize(_uvViewPosition);
float3 s12f4 = normalize((_udirectionalLights[0]._udirection + s12f3));
float s12f5 = clamp((dot(s1162._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s1161.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s12f6 = dot(s1065, s12f4);
float s12f7 = dot(normalize((s1065 - (s12d2 * 0.159999996))), s12f4);
(s1162._udirectSpecular *= 0.349999994);
(s1162._udirectSpecular += (((_udirectionalLights[0]._ucolor * s1067) * s12f5) * ((0.0399999991 * pow(max(0.0, (1.0 - (s12f6 * s12f6))), 46.0)) + (((s1161.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s12f7 * s12f7))), 12.0)))));
float3 s12f8 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12f9 = dot(s1065, normalize((s12f8 + s12f3)));
float s14f9 = max(0.0, (1.0 - (s12f9 * s12f9)));
(s1162._uindirectSpecular += (((((s1067 * sc9f) * s1162._uindirectDiffuse) / (s1161.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s14f9 * s14f9) * s14f9) * s14f9) * s14f9) * s14f9) * s14f9) * s14f9) * s14f9)));
}
{
float3 s12fa = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12fb = max(0.0, dot(_udirectionalLights[0]._udirection, s12fa));
float s12fc = (0.5 - (0.5 * dot(s12d2, s12fa)));
bool s14d5 = (s1166 >= 7);
if (s14d5)
{
(s14d5 = (s1166 <= 9));
}
bool s12fd = s14d5;
float s14d6 = {0};
if (s12fd)
{
(s14d6 = 0.949999988);
}
else
{
(s14d6 = 0.25999999);
}
(s1162._uindirectDiffuse += (((((((s1161.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s12fb) * s12fc) * s14d6) * lerp(1.0, sc9f, 0.600000024)));
if ((sca3 > 0.00999999978))
{
(s1162._udirectDiffuse *= (1.0 - (0.400000006 * sca3)));
(s1162._uindirectDiffuse = (lerp(s1162._uindirectDiffuse, (vec3_ctor(dot(s1162._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * sca3)) + (((((s1161.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * sca3) * max(0.0, s12fb))));
}
if (s12fd)
{
float s12fe = dot(s12d2, _udirectionalLights[0]._udirection);
float s14d7 = {0};
if ((s1166 == 7))
{
(s14d7 = 1.0);
}
else
{
float s14d8 = {0};
if ((s1166 == 8))
{
(s14d8 = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s14d8 = f_versoPolso());
}
(s14d7 = s14d8);
}
(s1162._udirectDiffuse += ((((((s1161.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s14d7)) * smoothstep(-0.319999993, 0.0199999996, s12fe)) * smoothstep(0.550000012, 0.0799999982, s12fe)) * sc9f));
}
}
{
float s14fa = (1.0 - clamp(dot(s12d2, normalize(_uvViewPosition)), 0.0, 1.0));
float s12ff = ((s14fa * s14fa) * s14fa);
(s1162._uindirectDiffuse *= (1.0 + ((((1.0 - sc9c) * sca0) * s12ff) * 1.60000002)));
bool s14d9 = (s1166 >= 7);
if (s14d9)
{
(s14d9 = (s1166 <= 9));
}
if (s14d9)
{
float s14da = {0};
if ((s1166 == 7))
{
(s14da = 0.800000012);
}
else
{
float s14db = {0};
if ((s1166 == 9))
{
(s14db = lerp(2.0, 0.800000012, f_versoPolso()));
}
else
{
(s14db = 2.0);
}
(s14da = s14db);
}
(s1162._udirectDiffuse += (((s1161.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s12ff) * s14da));
}
}
{
float s1300 = (f_grezza(60.0).x * sc9f);
if ((s1300 > 0.0))
{
float s1301 = dot(s12d2, normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz));
(s1162._uindirectDiffuse += (((s1161.xyz * float3(1.0, 0.930000007, 0.800000012)) * s1300) * ((0.100000001 + (0.419999987 * clamp((0.349999994 + (0.649999976 * s1301)), 0.0, 1.0))) + (0.100000001 * (1.0 - abs(s1301))))));
}
}
float3 s1302 = (s1162._udirectDiffuse + s1162._uindirectDiffuse);
float3 s1303 = (s1162._udirectSpecular + s1162._uindirectSpecular);
float3 s1304 = ((s1302 + s1303) + s1163);
(out_pc_fragColor = vec4_ctor(s1304, s1161.w));
(out_pc_fragColor.xyz = f_toneMapping(out_pc_fragColor.xyz));
(out_pc_fragColor = f_linearToOutputTexel_float4(out_pc_fragColor));
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
