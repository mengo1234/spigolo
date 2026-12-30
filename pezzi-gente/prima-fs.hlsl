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
uniform bool _ureceiveShadow : register(c10);
uniform float3 _uambientLightColor : register(c11);
uniform _sDirectionalLight_0 _udirectionalLights[1] : register(c12);
uniform _sHemisphereLight_0 _uhemisphereLights[1] : register(c14);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[1] : register(c17);
uniform float _useraLume : register(c19);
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
static float sc9b = {0};
static float sc9c = {0};
static float sc9d = {0};
static float sc9e = {0};
static float sc9f = {0};
static float3 sca0 = {0, 0, 0};
static float sca1 = {0};
static float sca2 = {0.0};
static float4 sd32 = {99.0, 0.0, 1.0, 0.0};
static float3 s1035 = {0, 0, 0};
static float s1036 = {0.0};
static float s1037 = {0};
static float s1038 = {1.0};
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
bool s12da = (sc34 < 0.0599999987);
if ((!s12da))
{
(s12da = (abs(sc38) > (sc35 * 3.20000005)));
}
if (s12da)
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
float s12db = {0};
if ((sc4a.x < 0.0))
{
(s12db = -1.0);
}
else
{
(s12db = 1.0);
}
float sc4e = s12db;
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
bool s12dc = (sc7b.y > 0.819999993);
if ((!s12dc))
{
(s12dc = (sc7b.y < 0.129999995));
}
if (s12dc)
{
return 0.0;
}
float s12dd = {0};
if ((sc7b.x < 0.0))
{
(s12dd = -1.0);
}
else
{
(s12dd = 1.0);
}
float sc7e = s12dd;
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
bool s12de = (sc80 > 0.00999999978);
if (s12de)
{
(s12de = (abs(sc7f) < 0.150000006));
}
if (s12de)
{
float sc8b = (smoothstep(0.100000001, 0.850000024, sc87) * smoothstep(0.144999996, 0.0549999997, abs(sc7f)));
(sc82 += (((sc80 * 0.0109999999) * sc8b) * f_cresta(((((sc7f + ((0.0199999996 * sc85.x) * sc7e)) + (0.00800000038 * sc81)) / (0.0500000007 * sc7d)) + 0.5))));
float sc8c = ((abs(sc85.x) * smoothstep(0.0199999996, 0.400000006, sc85.y)) * smoothstep(0.899999976, 0.550000012, sc85.y));
(sc82 += ((((sc80 * 0.00350000011) * sc8c) * smoothstep(0.129999995, 0.0399999991, abs(sc7f))) * f_cresta(((((abs(sc7f) - (0.0340000018 * sc85.y)) + (0.00600000005 * sc81)) / (0.0439999998 * sc7d)) + 0.300000012))));
}
return sc82;
}
float f_passoTuta(in bool sca4, in bool sca5)
{
float s12df = {0};
if ((sca4 && sca5))
{
(s12df = 3.58585858);
}
else
{
(s12df = 3.5999999);
}
return s12df;
}
float3 f_puntoTuta(in float sca7, in float sca8, in float sca9, in float scaa, in float scab)
{
float scac = abs((frac((sca8 / sca9)) - 0.5));
float scad = (1.0 - smoothstep(0.159999996, 0.469999999, (scab / sca9)));
float scae = lerp(0.74000001, (1.0 - smoothstep(0.310000002, 0.430000007, scac)), scad);
float scaf = (0.300000012 + (0.5 * scaa));
float scb0 = ((1.0 - smoothstep(max(0.0, (0.600000024 - scaf)), scaf, sca7)) * min(1.0, (0.600000024 / scaf)));
float scb1 = ((scb0 * scae) * (1.0 - smoothstep(1.60000002, 3.79999995, scaa)));
float scb2 = (scb1 * (1.0 - ((0.550000012 * smoothstep(0.0399999991, 0.389999986, scac)) * scad)));
float scb3 = ((scb0 * smoothstep(0.360000014, 0.479999989, scac)) * (1.0 - smoothstep(0.180000007, 0.649999976, max(scaa, scab))));
return vec3_ctor(scb1, scb2, scb3);
}
float f_intreccioTuta(in float scb5, in float scb6)
{
return (sin((scb5 * 6.28318548)) * (1.0 - smoothstep(0.140000001, 0.460000008, scb6)));
}
float3 f_tessutoCucito(in float2 scb8, in float3 scb9, in float3 scba, in float3 scbb, inout float scbc, inout float scbd)
{
float scbe = (scb8.x * 8.0);
float scbf = floor(scbe);
float scc0 = clamp(((frac(scbe) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float scc1 = (scb8.y * 2000.0);
bool scc2 = (scbf == 4.0);
bool scc3 = (scbf == 5.0);
bool scc4 = (scbf == 6.0);
bool scc5 = (scc1 > 180.0);
bool s12e0 = scc4;
if ((!s12e0))
{
bool s12e1 = scc2;
if (s12e1)
{
(s12e1 = (!scc5));
}
(s12e0 = s12e1);
}
bool scc6 = s12e0;
float s12e2 = {0};
if (scc5)
{
(s12e2 = 200.0);
}
else
{
(s12e2 = 0.0);
}
(scc1 -= s12e2);
float s12e3 = {0};
if (scc4)
{
(s12e3 = 120.0);
}
else
{
float s12e4 = {0};
if (scc3)
{
(s12e4 = 154.0);
}
else
{
float s12e5 = {0};
if (scc2)
{
float s12e6 = {0};
if (scc5)
{
(s12e6 = 87.0);
}
else
{
(s12e6 = 40.0);
}
(s12e5 = s12e6);
}
else
{
float s12e7 = {0};
if (scc5)
{
(s12e7 = 44.0);
}
else
{
(s12e7 = 130.0);
}
(s12e5 = s12e7);
}
(s12e4 = s12e5);
}
(s12e3 = s12e4);
}
float scc7 = s12e3;
float s12e8 = {0};
if (scc4)
{
(s12e8 = 540.0);
}
else
{
float s12e9 = {0};
if (scc3)
{
(s12e9 = 180.0);
}
else
{
float s12ea = {0};
if (scc2)
{
float s12eb = {0};
if (scc5)
{
(s12eb = 28.0);
}
else
{
(s12eb = 355.0);
}
(s12ea = s12eb);
}
else
{
float s12ec = {0};
if ((scbf == 3.0))
{
(s12ec = 19.0);
}
else
{
(s12ec = 116.0);
}
(s12ea = s12ec);
}
(s12e9 = s12ea);
}
(s12e8 = s12e9);
}
float scc8 = s12e8;
float scc9 = (scc0 * scc8);
float s12ed = {0};
if (scc6)
{
(s12ed = 999.0);
}
else
{
(s12ed = min(scc9, (scc8 - scc9)));
}
float scca = s12ed;
float sccb = min(scc1, (scc7 - scc1));
float sccc = min(scca, sccb);
float2 sccd = max(float2(0.0799999982, 0.0799999982), fwidth(vec2_ctor(scc9, scc1)));
bool scce = (scca < sccb);
float3 s12ee = {0, 0, 0};
if (scc2)
{
(s12ee = scba);
}
else
{
(s12ee = scb9);
}
float3 sccf = s12ee;
if (scc4)
{
(sccf = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), scb9, 0.119999997));
}
if (scc3)
{
(sccf = ((scb9 * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s12ef = {0};
if ((scbf == 3.0))
{
(s12ef = 2.5999999);
}
else
{
(s12ef = 4.0);
}
float scd0 = abs((sccc - s12ef));
if (scc3)
{
(scd0 = min(scd0, abs((sccc - 8.0))));
float scd1 = min(abs((scc1 - 46.0)), abs((scc1 - 108.0)));
bool s12f0 = (scd1 < scd0);
if (s12f0)
{
(s12f0 = (scca > 8.0));
}
if (s12f0)
{
(scd0 = scd1);
(scce = false);
}
}
float s12f1 = {0};
if (scce)
{
(s12f1 = sccd.x);
}
else
{
(s12f1 = sccd.y);
}
float scd2 = s12f1;
float s12f2 = {0};
if (scce)
{
(s12f2 = sccd.y);
}
else
{
(s12f2 = sccd.x);
}
float scd3 = s12f2;
float s12f3 = {0};
if (scce)
{
(s12f3 = scc1);
}
else
{
(s12f3 = scc9);
}
float scd4 = s12f3;
float3 scd5 = f_puntoTuta(scd0, scd4, f_passoTuta(scc2, scc6), scd2, scd3);
float scd6 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scd2 * 0.5)), scd0)) * (1.0 - smoothstep(1.45000005, 4.0, scd2)));
float scd7 = (1.0 - smoothstep(0.0, 2.79999995, sccc));
(sccf *= (((1.0 - (0.209999993 * scd6)) - (0.170000002 * scd7)) - (0.230000004 * scd5.z)));
float scd8 = (1.0 - smoothstep(0.200000003, 1.60000002, abs((sccc - 1.60000002))));
float s12f4 = {0};
if (scc2)
{
(s12f4 = 0.75999999);
}
else
{
(s12f4 = 0.239999995);
}
(sccf = lerp(sccf, lerp(sccf, scbb, 0.189999998), (scd8 * s12f4)));
float3 scd9 = min(float3(0.779999971, 0.779999971, 0.779999971), ((sccf * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(sccf = lerp(sccf, scd9, scd5.x));
(scbc += ((((0.000260000001 * scd8) - (0.000180000003 * scd6)) + (0.00033000001 * scd5.y)) - (0.000119999997 * scd5.z)));
float s12f5 = {0};
if (scc2)
{
(s12f5 = 0.270000011);
}
else
{
(s12f5 = 0.449999988);
}
float s12f6 = {0};
if (scc2)
{
(s12f6 = 0.0);
}
else
{
float s12f7 = {0};
if (scc4)
{
(s12f7 = 0.25);
}
else
{
(s12f7 = 0.140000001);
}
(s12f6 = s12f7);
}
float scda = ((scc1 * s12f5) + (scc9 * s12f6));
float scdb = f_intreccioTuta(scda, fwidth(scda));
float scdc = (f_intreccioTuta(scc9, sccd.x) * (1.0 - scd5.x));
float s12f8 = {0};
if ((scc4 || scc2))
{
(s12f8 = 0.129999995);
}
else
{
(s12f8 = 0.0549999997);
}
(sccf *= ((1.0 + (scdb * s12f8)) + (0.0480000004 * scdc)));
float s12f9 = {0};
if (scc2)
{
(s12f9 = 0.00026999999);
}
else
{
(s12f9 = 9.00000014e-05);
}
(scbc += ((scdb * s12f9) + (3.50000009e-05 * scdc)));
float s12fa = {0};
if (scc2)
{
(s12fa = 0.910000026);
}
else
{
float s12fb = {0};
if (scc4)
{
(s12fb = 0.670000017);
}
else
{
float s12fc = {0};
if (scc3)
{
(s12fc = 0.850000024);
}
else
{
(s12fc = 0.810000002);
}
(s12fb = s12fc);
}
(s12fa = s12fb);
}
(scbd = (((s12fa - (0.0850000009 * scd5.y)) + (0.0350000001 * scdb)) + (0.0179999992 * scdc)));
return sccf;
}
float3 f_davantiPista_int(in float scde, in int scdf, in float3 sce0, in float3 sce1, in float3 sce2)
{
if ((scdf < 0))
{
return lerp(sce0, sce1, step(1.31799996, scde));
}
if ((scdf > 6))
{
(scdf -= 7);
}
if ((scdf == 1))
{
float3 s12fd = {0, 0, 0};
if ((scde > 1.38300002))
{
(s12fd = sce1);
}
else
{
float3 s12fe = {0, 0, 0};
if ((scde > 1.35300004))
{
(s12fe = sce2);
}
else
{
(s12fe = sce0);
}
(s12fd = s12fe);
}
return s12fd;
}
if ((scdf == 2))
{
float3 s12ff = {0, 0, 0};
if ((scde > 1.30400002))
{
(s12ff = sce2);
}
else
{
float3 s1300 = {0, 0, 0};
if ((scde > 1.17799997))
{
(s1300 = sce1);
}
else
{
(s1300 = sce0);
}
(s12ff = s1300);
}
return s12ff;
}
if ((scdf == 3))
{
float3 s1301 = {0, 0, 0};
if ((scde > 1.38300002))
{
(s1301 = sce1);
}
else
{
(s1301 = sce0);
}
return s1301;
}
if ((scdf == 4))
{
float3 s1302 = {0, 0, 0};
if ((scde > 1.30400002))
{
(s1302 = sce0);
}
else
{
(s1302 = sce1);
}
return s1302;
}
if ((scdf == 5))
{
float3 s1303 = {0, 0, 0};
if ((scde > 1.30400002))
{
(s1303 = sce0);
}
else
{
float3 s1304 = {0, 0, 0};
if ((scde > 1.17799997))
{
(s1304 = sce2);
}
else
{
(s1304 = sce1);
}
(s1303 = s1304);
}
return s1303;
}
if ((scdf == 6))
{
float3 s1305 = {0, 0, 0};
bool s1306 = (scde > 1.35300004);
if (s1306)
{
(s1306 = (scde < 1.38300002));
}
if (s1306)
{
(s1305 = sce2);
}
else
{
(s1305 = sce0);
}
return s1305;
}
return sce0;
}
float3 f_rifinituraTuta(in float sce4, in float sce5, in float3 sce6, in float3 sce7, in float3 sce8, in float3 sce9, in float scea, inout float sceb, inout float scec, inout float sced, inout float scee)
{
float scef = floor((sce5 / 100.0));
float scf0 = (sce5 - (floor((sce5 / 200.0)) * 200.0));
float3 scf1 = {0, 0, 0};
(sced = 0.0);
(scee = 1.0);
(scec = 0.819999993);
bool s1307 = (scef > 11.5);
if (s1307)
{
(s1307 = (scef < 13.5));
}
if (s1307)
{
float scf2 = (scf0 / 10.0);
(scf1 = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, scf2)));
(sced = 0.850000024);
(scee = 0.0);
(scec = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, scf2)));
return scf1;
}
bool s1308 = (scef > 13.5);
if (s1308)
{
(s1308 = (scef < 15.5));
}
if (s1308)
{
(scf1 = float3(0.0219999999, 0.0240000002, 0.0280000009));
(scec = 0.439999998);
(scee = 0.0);
return scf1;
}
bool s1309 = (scef > 9.5);
if (s1309)
{
(s1309 = (scef < 11.5));
}
if (s1309)
{
float scf3 = frac(((scf0 / 1.70000005) + (sce4 * 2.0)));
float scf4 = (smoothstep(0.0500000007, 0.5, scf3) * smoothstep(1.0, 0.550000012, scf3));
(scf1 = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sce8, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((scf0 / 5.0999999) - sce4)))) * (0.600000024 + (0.600000024 * scf4))));
(scec = 0.779999971);
return scf1;
}
bool s130a = (scef > 15.5);
if (s130a)
{
(s130a = (scef < 17.5));
}
if (s130a)
{
(scf1 = float3(0.800000012, 0.819999993, 0.839999974));
(scf1 = lerp(scf1, float3(0.0299999993, 0.170000002, 0.419999987), step(48.0, scf0)));
(scf1 = lerp(scf1, float3(0.800000012, 0.200000003, 0.0500000007), (step(44.0, scf0) * step(scf0, 48.0))));
float scf5 = ((((step(12.0, scf0) * step(scf0, 26.0)) * step(0.119999997, sce4)) * step(sce4, 0.879999995)) * step(0.449999988, frac(((sce4 * 23.0) + (0.600000024 * sin((sce4 * 61.0)))))));
(scf1 = lerp(scf1, float3(0.0299999993, 0.0299999993, 0.0299999993), scf5));
(scf1 = lerp(scf1, float3(0.25, 0.25, 0.25), ((((step(0.119999997, sce4) * step(sce4, (0.300000012 + (0.25 * step(0.5, frac((scf0 * 0.0829999968))))))) * step(31.0, scf0)) * step(scf0, 41.0)) * step(0.550000012, frac((scf0 / 5.0))))));
(scec = 0.219999999);
(scee = 0.0);
return scf1;
}
bool s130b = (scef > 7.5);
if (s130b)
{
(s130b = (scef < 8.5));
}
if (s130b)
{
float scf6 = (abs((sce4 - 0.5)) * 2.0);
(scf1 = lerp(lerp(sce8, float3(0.600000024, 0.620000005, 0.639999986), 0.720000029), (sce6 * 0.550000012), smoothstep(0.620000005, 0.800000012, scf6)));
(scec = 0.400000006);
(scee = 0.300000012);
(sceb += (0.000119999997 * (1.0 - (scf6 * scf6))));
return scf1;
}
if ((scef > 18.5))
{
float scf7 = (min(sce4, (1.0 - sce4)) * 20.0);
float scf8 = max(0.0799999982, fwidth(scf0));
(scf1 = lerp(float3(0.0299999993, 0.0329999998, 0.0399999991), sce6, 0.100000001));
float scf9 = f_intreccioTuta((scf0 / 1.60000002), (scf8 / 1.60000002));
(scf1 *= (1.0 + (0.280000001 * scf9)));
float3 scfa = f_puntoTuta(abs((scf7 - 2.4000001)), scf0, 3.4000001, max(0.0799999982, (fwidth(sce4) * 20.0)), scf8);
(scf1 = lerp(scf1, float3(0.159999996, 0.170000002, 0.189999998), (scfa.x * 0.800000012)));
(sceb += ((7.9999998e-05 * scf9) + (0.000300000014 * scfa.y)));
(scec = 0.879999995);
return scf1;
}
bool scfb = (scef < 3.5);
bool s130c = (scef > 3.5);
if (s130c)
{
(s130c = (scef < 5.5));
}
bool scfc = s130c;
bool s130d = (scef > 5.5);
if (s130d)
{
(s130d = (scef < 7.5));
}
bool scfd = s130d;
bool s130e = (scef > 8.5);
if (s130e)
{
(s130e = (scef < 9.5));
}
bool scfe = s130e;
bool scff = (scef > 17.5);
if ((scfe || scff))
{
(scf0 = mod_emu(sce5, 100.0));
}
float s130f = {0};
if (scfb)
{
(s130f = 138.0);
}
else
{
float s1310 = {0};
if (scfc)
{
(s1310 = 147.0);
}
else
{
float s1311 = {0};
if (scfd)
{
(s1311 = 46.0);
}
else
{
float s1312 = {0};
if (scfe)
{
(s1312 = 68.0);
}
else
{
(s1312 = 560.0);
}
(s1311 = s1312);
}
(s1310 = s1311);
}
(s130f = s1310);
}
float sd00 = s130f;
float s1313 = {0};
if (scfb)
{
(s1313 = 150.0);
}
else
{
float s1314 = {0};
if (scfc)
{
(s1314 = 45.0);
}
else
{
float s1315 = {0};
if (scfd)
{
(s1315 = 655.0);
}
else
{
float s1316 = {0};
if (scfe)
{
(s1316 = 70.0);
}
else
{
(s1316 = 38.0);
}
(s1315 = s1316);
}
(s1314 = s1315);
}
(s1313 = s1314);
}
float sd01 = s1313;
if (scfd)
{
(scf0 *= 3.44700003);
}
float2 sd02 = vec2_ctor((sce4 * sd00), scf0);
float2 sd03 = max(float2(0.0799999982, 0.0799999982), fwidth(sd02));
float s1317 = {0};
if (scff)
{
(s1317 = 999.0);
}
else
{
(s1317 = min(sd02.x, (sd00 - sd02.x)));
}
float sd04 = s1317;
float sd05 = min(scf0, (sd01 - scf0));
float sd06 = min(sd04, sd05);
bool sd07 = (sd04 < sd05);
float3 s1318 = {0, 0, 0};
if (scff)
{
float3 s1319 = {0, 0, 0};
if ((scea > 0.5))
{
(s1319 = sce6);
}
else
{
(s1319 = sce9);
}
float s131a = {0};
if ((scea > 0.5))
{
(s131a = 0.300000012);
}
else
{
(s131a = 0.519999981);
}
(s1318 = lerp(s1319, float3(0.0199999996, 0.0219999999, 0.0270000007), s131a));
}
else
{
float3 s131b = {0, 0, 0};
if (scfe)
{
(s131b = (lerp(sce9, sce7, 0.5) * 0.819999993));
}
else
{
float3 s131c = {0, 0, 0};
if ((scea > 0.5))
{
(s131c = sce6);
}
else
{
float s131d = {0};
if (scfb)
{
(s131d = 0.920000017);
}
else
{
(s131d = 1.0);
}
(s131c = (sce9 * s131d));
}
(s131b = s131c);
}
(s1318 = s131b);
}
(scf1 = s1318);
if (scff)
{
float sd08 = f_intreccioTuta((sd02.x / 3.0999999), (sd03.x / 3.0999999));
(scf1 *= (1.0 + ((0.159999996 * sd08) * (1.0 - (scea * 0.600000024)))));
(sceb += ((0.000300000014 * sd08) * (1.0 - (scea * 0.600000024))));
}
else
{
if (scfe)
{
float2 sd09 = vec2_ctor(min((sd02.x - 10.0), ((sd00 - 10.0) - sd02.x)), min((scf0 - 9.0), (52.0 - scf0)));
float sd0a = smoothstep(-0.400000006, 0.600000024, min(sd09.x, sd09.y));
float3 sd0b = lerp(float3(0.600000024, 0.639999986, 0.680000007), float3(0.0299999993, 0.170000002, 0.419999987), step(38.0, scf0));
(sd0b = lerp(sd0b, float3(0.0500000007, 0.0500000007, 0.0500000007), ((step(0.5, frac((sd02.x / 4.30000019))) * step(scf0, 22.0)) * step(14.0, scf0))));
(scf1 = lerp(scf1, sd0b, sd0a));
(scec = lerp(scec, 0.159999996, sd0a));
(scee = (1.0 - sd0a));
(sceb -= (0.000500000024 * sd0a));
if ((sd0a > 0.5))
{
return scf1;
}
}
}
float sd0c = abs((sd06 - 2.5999999));
float sd0d = abs((sd06 - 7.5999999));
float sd0e = min(sd0c, sd0d);
float s131e = {0};
if (sd07)
{
(s131e = scf0);
}
else
{
(s131e = sd02.x);
}
float s131f = {0};
if (sd07)
{
(s131f = sd03.x);
}
else
{
(s131f = sd03.y);
}
float s1320 = {0};
if (sd07)
{
(s1320 = sd03.y);
}
else
{
(s1320 = sd03.x);
}
float3 sd0f = f_puntoTuta(sd0e, s131e, 3.5, s131f, s1320);
float s1321 = {0};
if (sd07)
{
(s1321 = sd03.x);
}
else
{
(s1321 = sd03.y);
}
float sd10 = s1321;
float sd11 = (1.0 - smoothstep(1.39999998, 4.0, sd10));
float sd12 = ((1.0 - smoothstep(0.449999988, (1.39999998 + (sd10 * 0.5)), sd0e)) * sd11);
float sd13 = (1.0 - smoothstep(0.0, 2.5999999, sd06));
(scf1 *= (((1.0 - (0.219999999 * sd12)) - (0.200000003 * sd13)) - (0.219999999 * sd0f.z)));
(scf1 = lerp(scf1, min(float3(0.800000012, 0.800000012, 0.800000012), ((scf1 * 1.5) + float3(0.0450000018, 0.0500000007, 0.057))), sd0f.x));
float sd14 = ((sd02.x + sd02.y) * 0.419999987);
float sd15 = f_intreccioTuta(sd14, fwidth(sd14));
(scf1 *= (1.0 + (0.0599999987 * sd15)));
(sceb += (((((4.99999987e-05 * sd15) - (0.000199999995 * sd12)) + (0.000300000014 * sd0f.y)) - (9.99999975e-05 * sd0f.z)) + ((0.000199999995 * smoothstep(0.200000003, 1.60000002, sd06)) * (1.0 - smoothstep(2.0, 5.0, sd06)))));
(scec = ((0.810000002 + (0.0299999993 * sd15)) - (0.0799999982 * sd0f.y)));
return scf1;
}
float3 f_telaVera(in float3 sd17)
{
(sd17 = max(sd17, float3(0.0, 0.0, 0.0)));
float sd18 = dot(sd17, float3(0.212599993, 0.715200007, 0.0722000003));
float sd19 = max(sd17.x, max(sd17.y, sd17.z));
(sd17 = lerp(vec3_ctor(sd18), sd17, (0.930000007 - (0.0700000003 * smoothstep(0.25, 0.899999976, sd19)))));
float s1322 = {0};
if ((sd19 < 0.360000014))
{
(s1322 = sd19);
}
else
{
(s1322 = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd19 - 0.360000014)) / 0.400000006))))));
}
float sd1a = s1322;
return (((sd17 * (sd1a / max(sd19, 9.99999975e-05))) * 0.970000029) + float3(0.0209999997, 0.0215000007, 0.023));
}
void f_luceStoffa__sReflectedLight_0(inout _sReflectedLight_0 sd1c, in float3 sd1d, in float3 sd1e, in float sd1f, in float sd20, in float sd21)
{
float sd22 = (1.0 - clamp(dot(sd1d, normalize(sd1e)), 0.0, 1.0));
float sd23 = ((sd22 * sd22) * (1.0 - (0.449999988 * sd22)));
float sd24 = (1.0 - smoothstep(0.620000005, 0.910000026, sd20));
float sd25 = lerp(1.0, (0.170000002 + (0.200000003 * sd24)), sd1f);
(sd1c._udirectSpecular *= sd25);
(sd1c._uindirectSpecular *= sd25);
(sd1c._uindirectDiffuse *= (1.0 + ((sd1f * (0.0900000036 + (0.649999976 * sd21))) * sd23)));
}
float f_caso(in float2 seea);
;
float f_onde(in float2 seed);
;
float4 f_cella_int(in int sec9);
;
float2 f_filaCalzone(in float sd2d, in float sd2e, in float sd2f)
{
float sd30 = (1.0 - smoothstep(0.800000012, 2.20000005, sd2f));
float sd31 = abs(sd2d);
return vec2_ctor(((smoothstep((0.550000012 + (sd2f * 0.5)), 0.200000003, sd31) * step(0.340000004, frac((sd2e * 290.0)))) * sd30), (smoothstep((1.5 + sd2f), 0.200000003, sd31) * (1.0 - smoothstep(2.0, 7.0, sd2f))));
}
void f_cuciCalzone(inout float3 sd34, in float sd35, in float sd36, in float sd37, in float sd38)
{
if ((abs((sd35 - 4.4000001)) < abs((sd32.x - 4.4000001))))
{
(sd32 = vec4_ctor(sd35, sd36, sd37, sd38));
}
}
void f_cuciVera(inout float3 sd3a, in float sd3b, in float sd3c, in float sd3d, in float sd3e)
{
float3 sd3f = (1.0 - smoothstep(float3(0.800000012, 2.0, 2.5), float3(2.20000005, 7.0, 9.0), vec3_ctor(sd3d)));
float2 sd40 = abs((sd3b - float2(2.20000005, 6.5999999)));
float4 sd41 = vec2_ctor((0.550000012 + (sd3d * 0.5)), (1.5 + sd3d)).xxyy;
float4 sd42 = clamp(((vec4_ctor(sd40, sd40) - sd41) / (0.200000003 - sd41)), 0.0, 1.0);
(sd42 = ((sd42 * sd42) * (3.0 - (2.0 * sd42))));
(sd42.xy *= step(float2(0.340000004, 0.340000004), frac(((sd3c + float2(0.0, 0.00170000002)) * 290.0))));
float sd43 = (max(sd42.x, sd42.y) * sd3f.x);
float sd44 = (max(sd42.z, sd42.w) * sd3f.y);
float sd45 = (smoothstep((1.10000002 + sd3d), 0.100000001, abs(sd3b)) * sd3f.z);
(sd3a *= ((1.0 - (0.400000006 * sd45)) - (0.129999995 * sd44)));
(sd3a = lerp(sd3a, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd3a * 1.5) + 0.0350000001)), (sd43 * 0.800000012)));
(sca1 += (((((0.000419999997 * smoothstep(-0.600000024, 0.600000024, sd3b)) * smoothstep(9.0, 7.0, sd3b)) - (0.000260000001 * sd44)) + (0.000199999995 * sd43)) * sd3e));
}
float3 f_taglioCalzone_int(in float3 sd47, in float3 sd48, in int sd49, in float sd4a, inout float sd4b)
{
float3 sd4c = _uvRest;
float sd4d = sd4c.y;
float2 sd4e = vec2_ctor(((abs(sd4c.x) - 0.0879999995) - (0.0289999992 * clamp(((0.894999981 - sd4d) / 0.800000012), 0.0, 1.0))), (sd4c.z + 0.00400000019));
float sd4f = max(length(sd4e), 0.00999999978);
float sd50 = atan_emu(sd4e.x, sd4e.y);
float sd51 = abs(sd50);
float sd52 = ((sd50 - 1.62) * sd4f);
float3 sd53 = lerp((sd47 * 0.419999987), float3(0.0140000004, 0.0170000009, 0.0240000002), 0.349999994);
float sd54 = dot(sd47, float3(0.300000012, 0.550000012, 0.150000006));
float3 s1323 = {0, 0, 0};
if ((sd54 < 0.0299999993))
{
(s1323 = ((sd47 * 1.89999998) + 0.0120000001));
}
else
{
(s1323 = (sd47 * 0.699999988));
}
float3 sd55 = s1323;
(sd4b = 1000.0);
if ((sd49 == 1))
{
float sd56 = (0.0299999993 + (0.0199999996 * smoothstep(0.300000012, 0.800000012, sd4d)));
float sd57 = (abs(sd52) - sd56);
(sd47 = lerp(sd47, sd48, smoothstep(sd4a, (-sd4a), sd57)));
(sd4b = sd57);
}
else
{
if ((sd49 == 2))
{
float sd58 = max((abs(((sd4d - 0.485000014) - (0.0199999996 * cos((sd50 * 2.0))))) - 0.135000005), ((sd51 - 1.01999998) * sd4f));
(sd47 = lerp(sd47, sd53, (smoothstep(sd4a, (-sd4a), sd58) * 0.850000024)));
(sd4b = sd58);
}
else
{
if ((sd49 == 3))
{
float sd59 = (abs(((sd50 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd4d))) * sd4f)) - 0.00419999985);
(sd47 = lerp(sd47, sd48, (smoothstep(sd4a, (-sd4a), sd59) * step(sd4d, 0.800000012))));
float sd5a = ((sd50 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd4d))) * sd4f);
(sd47 = lerp(sd47, sd53, ((smoothstep((-sd4a), sd4a, (sd5a - 0.00419999985)) * smoothstep(sd4a, (-sd4a), sd52)) * 0.800000012)));
}
else
{
if ((sd49 == 4))
{
float sd5b = (((sd4d - 0.439999998) - (0.0299999993 * sin(sd50))) - (0.0140000004 * cos(sd50)));
(sd47 = lerp(sd47, sd53, (smoothstep(sd4a, (-sd4a), sd5b) * 0.899999976)));
(sd47 = lerp(sd47, sd48, smoothstep(sd4a, (-sd4a), (abs((sd5b - 0.00899999961)) - 0.00449999981))));
(sd4b = sd5b);
}
else
{
if ((sd49 == 5))
{
float sd5c = (abs((abs((sd52 - 0.00600000005)) - 0.0130000003)) - 0.00620000018);
(sd47 = lerp(sd47, sd48, (smoothstep(sd4a, (-sd4a), sd5c) * smoothstep(0.189999998, 0.200000003, sd4d))));
(sd4b = sd5c);
}
else
{
if ((sd49 == 6))
{
float2 sd5d = (vec2_ctor(((sd50 * sd4f) + (sd4c.x * 0.300000012)), sd4d) * 13.0);
(sd5d += (0.5 * vec2_ctor(f_onde((sd5d * 0.5)), f_onde(((sd5d * 0.5) + 7.0)))));
float2 sd5e = floor(sd5d);
float2 sd5f = frac(sd5d);
float s1324 = {0};
if ((f_caso(sd5e) > 0.5))
{
(s1324 = 1.0);
}
else
{
(s1324 = -1.0);
}
float s1325 = {0};
if ((f_caso(sd5e) > 0.5))
{
(s1325 = 0.0);
}
else
{
(s1325 = 1.0);
}
float sd60 = step(((sd5f.x * s1324) + s1325), sd5f.y);
float sd61 = f_caso((sd5e + (sd60 * 17.0)));
(sd47 = lerp(sd47, sd55, ((step(0.449999988, sd61) * 0.75) + (step(0.819999993, sd61) * 0.25))));
}
}
}
}
}
}
return sd47;
}
void f_calzoniNeve_int(inout float3 sd63, in float3 sd64, in float3 sd65, in int sd66, in float sd67, in float sd68, in float sd69)
{
float3 sd6a = _uvRest;
float sd6b = abs(sd6a.x);
float sd6c = sd6a.y;
float sd6d = clamp(((0.894999981 - sd6c) / 0.800000012), 0.0, 1.0);
float2 sd6e = vec2_ctor(((sd6b - 0.0879999995) - (0.0289999992 * sd6d)), (sd6a.z + 0.00400000019));
float sd6f = max(length(sd6e), 0.00999999978);
float sd70 = atan_emu(sd6e.x, sd6e.y);
float sd71 = abs(sd70);
float sd72 = max(0.00039999999, (sd67 * 0.000600000028));
float sd73 = smoothstep(0.800000012, 0.74000001, sd6c);
float sd74 = ((sd70 - 1.62) * sd6f);
float sd75 = ((sd70 + 1.62) * sd6f);
float sd76 = smoothstep(1.35000002, 0.899999976, sd71);
float sd77 = smoothstep(1.75, 2.29999995, sd71);
float sd78 = {0};
(sd63 = f_taglioCalzone_int(sd63, sd65, sd66, sd72, sd78));
if ((sd68 < 0.00999999978))
{
return;
}
if ((sd66 != 5))
{
f_cuciCalzone(sd63, (sd74 * 1000.0), sd6c, sd67, sd68);
}
f_cuciCalzone(sd63, ((-sd75) * 1000.0), sd6c, sd67, (sd68 * sd73));
bool s1326 = (abs(sd78) < 0.0120000001);
if (s1326)
{
(s1326 = (sd66 != 5));
}
if (s1326)
{
float s1327 = {0};
if ((sd66 == 1))
{
(s1327 = sd6c);
}
else
{
(s1327 = (sd70 * sd6f));
}
f_cuciCalzone(sd63, (sd78 * 1000.0), s1327, sd67, sd68);
}
if ((sd71 > 1.5))
{
f_cuciCalzone(sd63, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sd6b))) - sd6c) * 1000.0), sd6a.x, sd67, sd68);
}
float sd79 = ((((abs((sd6c - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sd6a.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s1328 = (sd6b < 0.061999999);
if (s1328)
{
(s1328 = (abs(sd79) < 12.0));
}
if (s1328)
{
f_cuciCalzone(sd63, sd79, (sd6a.z + sd6c), sd67, sd68);
}
{ for(int sd7a = {0}; (sd7a < 2); (sd7a++))
{
float s1329 = {0};
if ((sd7a == 0))
{
(s1329 = 1.0);
}
else
{
(s1329 = -1.0);
}
float sd7b = s1329;
float sd7c = ((1.62 - sd71) / 0.720000029);
bool s132a = (sd7c < 0.0);
if ((!s132a))
{
(s132a = (sd7c > 1.0));
}
if (s132a)
{
continue;
}
float sd7d = ((((sd6c - 0.49000001) - (sd7b * (0.0520000011 - (0.0260000005 * sd7c)))) * 1000.0) * sd7b);
float sd7e = (1.0 - smoothstep(0.75, 1.0, sd7c));
float2 sd7f = f_filaCalzone((sd7d - 2.4000001), (sd71 * sd6f), sd67);
float sd80 = ((smoothstep((1.20000005 + sd67), 0.100000001, abs(sd7d)) * sd7e) * (1.0 - smoothstep(2.5, 9.0, sd67)));
(sd63 *= (1.0 - (0.360000014 * sd80)));
(sd63 = lerp(sd63, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd63 * 1.5) + 0.0350000001)), ((sd7f.x * sd7e) * 0.75)));
(sca1 += (((-0.00039999999 * sd80) + (((0.00109999999 * exp((((-sd7d) * sd7d) * 0.00600000005))) * sd7e) * step(0.0, (-sd7d)))) * sd68));
}
}
int s132b = {0};
if ((sd6a.x < 0.0))
{
(s132b = 195);
}
else
{
(s132b = 194);
}
float sd81 = smoothstep(0.25, 1.10000002, f_cella_int(s132b).w);
int s132c = {0};
if ((sd6a.x < 0.0))
{
(s132c = 213);
}
else
{
(s132c = 212);
}
float sd82 = smoothstep(0.349999994, 1.45000005, f_cella_int(s132c).w);
bool s132d = (sd6a.z < 0.0);
if (s132d)
{
(s132d = (sd6c > 0.680000007));
}
if (s132d)
{
if ((sd6b < 0.0120000001))
{
f_cuciCalzone(sd63, (sd6a.x * 1000.0), sd6c, sd67, sd68);
}
float sd83 = ((sd82 * exp((((-sd6b) * sd6b) / 0.000449999992))) * smoothstep(0.689999998, 0.74000001, sd6c));
(sd63 *= (1.0 - (0.419999987 * sd83)));
(sc9e *= (1.0 - (0.349999994 * sd83)));
}
{
float sd84 = ((sd82 * exp((((-((sd6c - 0.639999986) + (0.100000001 * (sd6b - 0.100000001)))) * ((sd6c - 0.639999986) + (0.100000001 * (sd6b - 0.100000001)))) / 0.000150000007))) * smoothstep(2.0, 2.5999999, sd71));
(sd63 *= (1.0 - (0.200000003 * sd84)));
}
float sd85 = f_onde(vec2_ctor(((sd70 * 2.0999999) + (sd6a.x * 9.0)), (sd6c * 9.0)));
float sd86 = (((sd6c + (0.0199999996 * sin(((sd70 * 1.70000005) + (sd85 * 4.0))))) + (0.0160000008 * sd85)) * 1.0);
float sd87 = (((pow((0.5 + (0.5 * sin(((sd86 * 104.0) + (sd85 * 2.5999999))))), 1.70000005) * smoothstep(0.215000004, 0.254999995, sd6c)) * smoothstep(0.38499999, 0.289999992, sd6c)) * smoothstep(0.25, 0.600000024, (f_onde(vec2_ctor(((sd70 * 1.29999995) + 3.0), (sd6c * 26.0))) + (0.25 * sd77))));
float sd88 = (((pow((0.5 + (0.5 * sin((((sd6c + (((0.100000001 * abs((sd70 - (3.1400001 * sign(sd70))))) * sd6f) * sign((sd6c - 0.485000014)))) * 118.0) + (sd85 * 1.60000002))))), 1.79999995) * smoothstep(0.0850000009, 0.00999999978, abs((sd6c - 0.485000014)))) * sd77) * sd81);
float sd89 = ((((pow((0.5 + (0.5 * sin((((sd6c - (sd6b * 1.10000002)) * 92.0) + (sd85 * 2.20000005))))), 1.89999998) * smoothstep(0.644999981, 0.699999988, sd6c)) * smoothstep(0.800000012, 0.75, sd6c)) * sd76) * smoothstep(0.170000002, 0.100000001, sd6b));
float s1494 = (0.5 + (0.5 * sin(((atan_emu((sd6b - 0.0120000001), (sd6c - 0.689999998)) * 9.0) + (sd85 * 1.60000002)))));
float sd8a = ((((s1494 * s1494) * smoothstep(1.89999998, 2.5, sd71)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sd6b, (sd6c - 0.699999988))))) * sd82);
float sd8b = ((((sd8a * 0.699999988) + (sd87 * 0.800000012)) + sd88) + (sd89 * 0.800000012));
float sd8c = (1.0 - smoothstep(4.0, 14.0, sd67));
(sca1 += ((sd8b * 0.00209999993) * sd68));
float s132e = {0};
if (((((sd87 + sd88) + sd89) + sd8a) > 0.0199999996))
{
(s132e = 1.0);
}
else
{
(s132e = 0.0);
}
(sd63 *= (1.0 + (((0.109999999 * sd8b) - ((0.0549999997 * s132e) * smoothstep(0.300000012, 0.0, sd8b))) * sd8c)));
float sd8d = (max((exp(((-dot(vec2_ctor((sd70 * sd6f), (sd6c - 0.5)), vec2_ctor((sd70 * sd6f), (sd6c - 0.5)))) / 0.00319999992)) * step(sd71, 1.39999998)), ((exp((((-(sd6c - 0.74000001)) * (sd6c - 0.74000001)) / 0.00359999994)) * sd77) * 0.800000012)) * (0.400000006 + (0.600000024 * sd69)));
(sd63 = lerp(sd63, ((sd63 * 1.17999995) + 0.00800000038), (sd8d * 0.550000012)));
(sc9c = clamp((sc9c - (0.0900000036 * sd8d)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sd8f, in float3 sd90, in float3 sd91, in float3 sd92, in int sd93, in bool sd94, in float sd95, in float sd96, in float sd97, in float sd98, in float sd99, in float sd9a, in float sd9b, in float sd9c, in float sd9d)
{
float3 sd9e = _uvRest;
float sd9f = dot(sd8f, float3(0.300000012, 0.550000012, 0.150000006));
float3 s132f = {0, 0, 0};
if ((sd9f < 0.0399999991))
{
(s132f = ((sd8f * 1.89999998) + 0.0140000004));
}
else
{
(s132f = (sd8f * 0.660000026));
}
float3 sda0 = s132f;
float sda1 = atan_emu(sd9e.x, (sd9e.z + 0.00999999978));
if ((sd93 == 0))
{
float2 s1330 = {0, 0};
if (sd94)
{
(s1330 = vec2_ctor((sd9e.z * 1.5), ((sd9e.y - abs(sd9e.x)) * 0.800000012)));
}
else
{
(s1330 = vec2_ctor((sda1 * 0.170000002), sd9e.y));
}
float2 sda2 = (s1330 * 11.0);
(sda2 += (0.600000024 * vec2_ctor(f_onde((sda2 * 0.600000024)), f_onde(((sda2 * 0.600000024) + 5.0)))));
float2 sda3 = floor(sda2);
float2 sda4 = frac(sda2);
bool sda5 = (f_caso(sda3) > 0.5);
float s1331 = {0};
if (sda5)
{
(s1331 = step(sda4.x, sda4.y));
}
else
{
(s1331 = (2.0 + step((1.0 - sda4.x), sda4.y)));
}
float sda6 = f_caso((sda3 + (s1331 * 17.0)));
(sd8f = lerp(sd8f, sda0, (step(0.449999988, sda6) * 0.800000012)));
(sd8f = lerp(sd8f, sd91, (step(0.860000014, sda6) * 0.899999976)));
}
if ((sd93 == 1))
{
{ for(int sda7 = {0}; (sda7 < 3); (sda7++))
{
float sda8 = ((sd95 + 0.075000003) + (0.0340000018 * float_ctor_int(sda7)));
float3 s1332 = {0, 0, 0};
if ((sda7 == 1))
{
(s1332 = sd92);
}
else
{
(s1332 = sd91);
}
(sd8f = lerp(sd8f, s1332, smoothstep(sd9b, (-sd9b), (abs(sda8) - 0.0125000002))));
}
}
}
bool s1333 = (sd93 == 2);
if (s1333)
{
(s1333 = (!sd94));
}
if (s1333)
{
float sda9 = ((abs((frac((sda1 * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sdaa = ((sd96 - 0.075000003) + sda9);
(sd8f = lerp(sd8f, sd90, ((smoothstep(sd9b, (-sd9b), (abs(sdaa) - 0.0170000009)) * step(0.0, sd96)) * step(sd97, 0.0))));
(sd8f = lerp(sd8f, sd92, ((smoothstep(sd9b, (-sd9b), (abs((sdaa + 0.0399999991)) - 0.00700000022)) * step(0.0, sd96)) * step(sd97, 0.0))));
}
bool s1334 = (sd93 == 3);
if (s1334)
{
(s1334 = (!sd94));
}
if (s1334)
{
float sdab = ((f_onde(vec2_ctor(((sd9e.z * 13.0) + (sd9e.x * 9.0)), (sd9e.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sd9e.z * 31.0), (sd9e.y * 27.0))) * 0.300000012));
float sdac = frac((sdab * 9.0));
float sdad = max(fwidth((sdab * 9.0)), 0.0199999996);
(sd8f = lerp(sd8f, lerp(sd8f, sd92, 0.550000012), ((smoothstep((0.100000001 + sdad), 0.100000001, min(sdac, (1.0 - sdac))) * smoothstep(0.0, sd9b, sd9a)) * (1.0 - smoothstep(0.300000012, 0.899999976, sdad)))));
}
if ((sd93 == 5))
{
float s1335 = {0};
if (sd94)
{
(s1335 = (sd9e.y - abs(sd9e.x)));
}
else
{
(s1335 = (sd9e.y + (0.550000012 * abs(sd9e.x))));
}
float sdae = frac((s1335 * 15.0));
float sdaf = ((fwidth(sd9e.y) * 15.0) + 0.00999999978);
float sdb0 = (smoothstep((0.5 + sdaf), (0.5 - sdaf), sdae) * smoothstep(0.0, sdaf, sdae));
if (sd94)
{
(sd8f = lerp(sd8f, sda0, (sdb0 * 0.550000012)));
}
else
{
(sd8f = lerp(sd8f, sd91, ((sdb0 * step(0.0, sd96)) * step(sd97, 0.0))));
}
}
bool s1337 = (sd93 == 6);
if (s1337)
{
(s1337 = (!sd94));
}
bool s1336 = s1337;
if (s1336)
{
(s1336 = (sd95 < -0.0500000007));
}
if (s1336)
{
float2 sdb1 = (vec2_ctor(((sda1 * 0.155000001) + sd9e.y), ((sda1 * 0.155000001) - sd9e.y)) * 17.0);
float2 sdb2 = abs((frac(sdb1) - 0.5));
float sdb3 = (0.5 - max(sdb2.x, sdb2.y));
float sdb4 = max((sd9d * 0.0170000009), 0.0120000001);
float sdb5 = smoothstep((0.0500000007 + sdb4), 0.00999999978, sdb3);
(sd8f *= (1.0 - ((0.300000012 * sdb5) * (1.0 - smoothstep(0.0500000007, 0.200000003, sdb4)))));
(sca1 += ((0.00159999996 * smoothstep(0.0, 0.300000012, sdb3)) * sd9c));
}
}
void f_giaccaNeve_int(inout float3 sdb7, in float3 sdb8, in float3 sdb9, in float3 sdba, in int sdbb, in bool sdbc, in bool sdbd, in float sdbe, in float sdbf, in float sdc0, in float sdc1, in float sdc2)
{
bool sdc3 = (_uvUvp.y > 0.644999981);
float s1338 = {0};
if (sdc3)
{
(s1338 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s1338 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float sdc4 = s1338;
float sdc5 = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float sdc6 = (1.0 - abs(sdc5));
float sdc7 = (sdc6 * sdc6);
float sdc8 = abs(_uvRest.x);
float sdc9 = dot(vec3_ctor((sdc8 - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool sdca = (sdbb > 6);
if (sdca)
{
(sdbb -= 7);
}
bool s1339 = (sdbb == 2);
if ((!s1339))
{
(s1339 = (sdbb == 5));
}
bool sdcb = s1339;
float s133a = {0};
if (sdcb)
{
(s133a = ((sdc8 - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s133a = ((_uvRest.y - 1.38300002) + (0.419999987 * sdc8)));
}
float sdcc = s133a;
if ((!sdcb))
{
(sdcc += ((0.159999996 * smoothstep(-0.112000003, -0.0659999996, ((0.699999988 * (sdc8 - 0.209999993)) + (0.691999972 * (_uvRest.y - 1.42799997))))) * smoothstep(0.0350000001, 0.0850000009, sdc9)));
}
float sdcd = (min(sdcc, (0.136999995 - sdc9)) * 1.45000005);
float s133b = {0};
if (sdc3)
{
(s133b = (0.870000005 - sdc4));
}
else
{
(s133b = (sdc4 - 0.0850000009));
}
float sdce = s133b;
float sdcf = max(0.000199999995, (fwidth(sdcd) * 0.550000012));
float sdd0 = smoothstep((-sdcf), sdcf, sdcd);
float sdd1 = (1.0 - smoothstep((-sdcf), sdcf, sdce));
float sdd2 = min(abs(sdcd), abs(sdce));
float3 sdd3 = sdb8;
float sdd4 = (smoothstep((-sdcf), sdcf, (sdcd + 0.0430000015)) - sdd0);
if ((sdbb >= 0))
{
float s133c = {0};
if (sdc3)
{
(s133c = sdcd);
}
else
{
(s133c = ((sdc4 - 0.495000005) + (0.101999998 * sdc7)));
}
float sdd5 = s133c;
float s133d = {0};
if (sdc3)
{
(s133d = ((0.600000024 - sdc4) + (0.0659999996 * sdc5)));
}
else
{
(s133d = ((sdc4 - 0.660000026) + (0.129999995 * sdc7)));
}
float sdd6 = s133d;
float sdd7 = smoothstep((-sdcf), sdcf, sdd5);
float sdd8 = smoothstep((-sdcf), sdcf, sdd6);
float sdd9 = (((sdc6 - 0.600000024) + (0.140000001 * abs((sdc4 - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, sdc4)));
(sdd9 -= (0.899999976 * smoothstep(0.660000026, 0.800000012, sdc4)));
float sdda = smoothstep((-sdcf), sdcf, sdd9);
if ((sdbb == 1))
{
(sdd3 = lerp(lerp(sdb8, sdba, sdd4), sdb9, sdd0));
}
if ((sdbb == 2))
{
float3 s133e = {0, 0, 0};
if (sdc3)
{
(s133e = sdb8);
}
else
{
(s133e = lerp(lerp(sdb8, sdb9, sdd7), lerp(sdb8, sdba, ((1.0 - sdda) * ((1.0 - sdd0) - sdd4))), sdd8));
}
(sdd3 = s133e);
}
if ((sdbb == 3))
{
float s133f = {0};
if (sdc3)
{
(s133f = sdd0);
}
else
{
(s133f = max(sdd0, sdda));
}
(sdd3 = lerp(sdb8, sdb9, s133f));
}
if ((sdbb == 4))
{
(sdd3 = lerp(sdb9, sdb8, sdd8));
}
if ((sdbb == 5))
{
float3 s1340 = {0, 0, 0};
if (sdc3)
{
(s1340 = sdb8);
}
else
{
(s1340 = lerp(lerp(sdb9, sdba, sdd7), sdb8, sdd8));
}
(sdd3 = s1340);
}
if ((sdbb == 6))
{
(sdd3 = lerp(sdb8, sdba, sdd4));
}
if (sdca)
{
f_stampaNeve_int(sdd3, sdb8, sdb9, sdba, sdbb, sdc3, sdcd, sdd5, sdd6, sdc6, sdc4, sdd9, sdcf, sdbf, sdbe);
}
bool s1341 = (!sdc3);
if (s1341)
{
bool s1343 = (sdbb == 2);
if ((!s1343))
{
(s1343 = (sdbb == 4));
}
bool s1342 = s1343;
if ((!s1342))
{
(s1342 = (sdbb == 5));
}
(s1341 = s1342);
}
if (s1341)
{
float s1344 = {0};
if ((sdbb == 4))
{
(s1344 = abs(sdd6));
}
else
{
(s1344 = min(abs(sdd5), abs(sdd6)));
}
(sdd2 = min(sdd2, s1344));
}
bool s1345 = (sdbb == 1);
if ((!s1345))
{
(s1345 = (sdbb == 6));
}
if (s1345)
{
(sdd2 = min(sdd2, abs((sdcd + 0.0430000015))));
}
float3 s1346 = {0, 0, 0};
bool s1347 = sdc3;
if (s1347)
{
bool s1348 = (sdbb == 1);
if ((!s1348))
{
(s1348 = (sdbb == 3));
}
(s1347 = s1348);
}
if (s1347)
{
(s1346 = sdb9);
}
else
{
(s1346 = sdb8);
}
float3 sddb = s1346;
float3 s1349 = {0, 0, 0};
bool s134a = (sdbb == 4);
if (s134a)
{
(s134a = (!sdc3));
}
if (s134a)
{
(s1349 = sdb9);
}
else
{
float s134b = {0};
if (sdc3)
{
(s134b = 0.5);
}
else
{
(s134b = 0.550000012);
}
(s1349 = (sddb * s134b));
}
(sdd3 = lerp(sdd3, s1349, sdd1));
float s134c = {0};
if (sdc3)
{
(s134c = ((sdc4 - 0.564999998) + (0.108000003 * sdc5)));
}
else
{
(s134c = (sdd9 - 0.0939999968));
}
float sddc = s134c;
bool s134d = sdca;
if (s134d)
{
(s134d = (sdbb == 1));
}
if (s134d)
{
(sddc = min(sddc, ((-sdcd) - 0.200000003)));
}
float sddd = (smoothstep((-sdcf), sdcf, sddc) * (1.0 - sdd1));
float sdde = (1.0 - smoothstep((0.0130000003 - sdcf), (0.0130000003 + sdcf), abs((sddc + 0.0250000004))));
float3 sddf = lerp((sdd3 * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s134e = {0, 0, 0};
if ((sdbb == 0))
{
(s134e = sdb8);
}
else
{
float3 s134f = {0, 0, 0};
if ((sdbb == 3))
{
(s134f = sdb9);
}
else
{
(s134f = sdba);
}
(s134e = s134f);
}
float3 sde0 = s134e;
if (sdc3)
{
(sdd3 = lerp(sdd3, sddf, (sddd * 0.899999976)));
(sdd3 = lerp(sdd3, sde0, (sdde * 0.910000026)));
}
else
{
(sdd3 = lerp(sdd3, sddf, (sddd * 0.74000001)));
(sdd3 = lerp(sdd3, sde0, (((sdde * 0.620000005) * (1.0 - sdd0)) * (1.0 - sdd1))));
}
if (sdcb)
{
float sde1 = smoothstep((-sdcf), sdcf, (sdcd + 0.0340000018));
float3 s1350 = {0, 0, 0};
if ((sdbb == 5))
{
(s1350 = sdba);
}
else
{
(s1350 = sdb8);
}
(sdd3 = lerp(sdd3, lerp(s1350, sdb9, sdd0), sde1));
(sdd2 = min(sdd2, abs((sdcd + 0.0340000018))));
}
(sdd2 = min(sdd2, abs(sddc)));
(sdb7 = lerp(sdd3, sdb7, sdc2));
}
float s1351 = {0};
if (sdc3)
{
(s1351 = 570.0);
}
else
{
(s1351 = 745.0);
}
float sde2 = (sdd2 * s1351);
float s1352 = {0};
if (sdc3)
{
(s1352 = 840.0);
}
else
{
(s1352 = 1280.0);
}
float sde3 = (_uvUvp.x * s1352);
float sde4 = (1.0 - smoothstep(0.850000024, 2.0999999, sdbe));
float sde5 = (1.0 - smoothstep(0.349999994, (2.79999995 + (sdbe * 0.379999995)), sde2));
float sde6 = min(abs((sde2 - 3.0)), abs((sde2 - 7.5)));
float sde7 = (1.0 - smoothstep(0.280000001, 1.29999995, sde6));
float sde8 = ((sde7 * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((sde3 / 3.5999999)) - 0.5))))) * sde4);
float sde9 = ((1.0 - smoothstep(2.0, 11.0, sdbe)) * (1.0 - sdc2));
float s1353 = {0};
if (sdc3)
{
(s1353 = 0.0);
}
else
{
(s1353 = (smoothstep(0.720000029, 0.954999983, sdc6) * (1.0 - smoothstep(0.639999986, 0.74000001, sdc4))));
}
float sdea = max(sdd1, s1353);
float sdeb = ((sdd1 * abs((frac((sde3 / 3.79999995)) - 0.5))) * sde4);
float sdec = ((((0.000339999999 * sde8) - (0.000560000015 * sde5)) - ((0.000220000002 * sde7) * sde4)) + (0.000390000001 * sdeb));
(sca1 += ((sdec * sde9) * sdbf));
(sc9e *= (1.0 - ((0.25999999 * sde5) * sde9)));
(sdb7 *= ((1.0 - (0.0700000003 * sdea)) - (sde9 * (((0.25 * sde5) + ((0.119999997 * sde7) * sde4)) + (0.25 * sdeb)))));
(sdb7 = lerp(sdb7, min(float3(0.839999974, 0.839999974, 0.839999974), ((sdb7 * 1.49000001) + 0.0460000001)), ((sde8 * 0.769999981) * sde9)));
float s1354 = {0};
if (sdbc)
{
(s1354 = 0.785000026);
}
else
{
float s1355 = {0};
if (sdbd)
{
(s1355 = 0.833999991);
}
else
{
(s1355 = 0.875999987);
}
(s1354 = s1355);
}
float sded = s1354;
float sdee = lerp(0.5, sdc0, (1.0 - smoothstep(0.649999976, 3.0, sdbe)));
float sdef = ((sdc1 - 0.5) * (1.0 - smoothstep(3.0, 11.0, sdbe)));
(sc9c = clamp((((sded + (0.0799999982 * sdea)) + (0.0759999976 * (sdee - 0.5))) - (0.0820000023 * sdef)), 0.649999976, 0.949999988));
float s1356 = {0};
if (sdbc)
{
(s1356 = 0.159999996);
}
else
{
float s1357 = {0};
if (sdbd)
{
(s1357 = 0.219999999);
}
else
{
(s1357 = 0.319999993);
}
(s1356 = s1357);
}
(sc9f = s1356);
float s1358 = {0};
if (sdbc)
{
(s1358 = 0.790000021);
}
else
{
(s1358 = 1.0);
}
(sc9b = s1358);
float s1359 = {0};
if (sdbc)
{
(s1359 = 0.135000005);
}
else
{
(s1359 = 0.0820000023);
}
(sdb7 *= (1.0 + (s1359 * sdef)));
}
void f_bottoncino(inout float3 se17, in float2 se18, in float se19, in float3 se1a, in float se1b)
{
float se1c = (length(se18) / se19);
if ((se1c > 1.60000002))
{
return;
}
float se1d = max(fwidth(se1c), 0.0199999996);
float se1e = smoothstep((1.0 + se1d), (1.0 - se1d), se1c);
float2 se1f = ((abs(se18) / se19) - 0.239999995);
(se17 = lerp((se17 * (1.0 - (0.300000012 * smoothstep(1.60000002, 1.0, se1c)))), ((se1a * (0.800000012 + (0.349999994 * smoothstep(0.620000005, 0.800000012, se1c)))) * (1.0 - (0.75 * smoothstep((0.159999996 + se1d), (0.159999996 - se1d), length(se1f))))), se1e));
(sc9c = lerp(sc9c, 0.340000004, se1e));
(sc9b *= (1.0 - se1e));
(sca1 += ((0.00109999999 * smoothstep(1.04999995, 0.850000024, se1c)) * se1b));
}
void f_collettoGente(inout float3 se21, in bool se22, in float se23, in float se24)
{
if (se22)
{
float se25 = abs(_uvRest.x);
float se26 = sin(((_uvRest.x * 9000.0) + (_uvRest.y * 5200.0)));
(se21 = ((float3(0.360000014, 0.0199999996, 0.0340000018) * (0.860000014 + (0.200000003 * f_onde((_uvRest.xy * 190.0))))) * (1.0 - ((0.349999994 * smoothstep(0.0160000008, 0.00800000038, se25)) * step(0.00779999979, se25)))));
(sca1 += ((3.9999999e-05 * se26) * se24));
(sc9c = 0.460000008);
return;
}
float se27 = ((_uvUvp.y - 0.981999993) * 3333.30005);
if ((se27 < 14.0))
{
f_cuciCalzone(se21, se27, (_uvRest.x + _uvRest.z), se23, se24);
}
(se21 *= 1.03999996);
(sca1 += (((4.99999987e-05 * sin((((_uvRest.x + _uvRest.y) + _uvRest.z) * 7000.0))) * se24) * (1.0 - smoothstep(0.200000003, 0.600000024, se23))));
}
void f_camiciaGente_int(inout float3 se29, in float3 se2a, in int se2b, in float se2c, in float se2d, in bool se2e)
{
float3 se2f = _uvRest;
float se30 = abs(se2f.x);
float se31 = se2f.y;
float se32 = max(0.00039999999, (se2c * 0.000600000028));
float se33 = ((((se30 - 0.209999993) * 0.694999993) - ((se31 - 1.42799997) * 0.703000009)) + (se2f.z * 0.149000004));
bool se34 = (_uvUvp.y > 0.644999981);
bool s135a = (se2f.z > 0.0);
if (s135a)
{
(s135a = (!se34));
}
bool se35 = s135a;
if ((se2b == 3))
{
if (se35)
{
float se36 = max(max(((se30 - 0.125) + ((0.100000001 * smoothstep(1.01999998, 1.13499999, se31)) * 0.550000012)), (se31 - 1.13499999)), (0.985000014 - se31));
if ((abs(se36) < 0.0140000004))
{
f_cuciCalzone(se29, ((-se36) * 1000.0), (se31 + se2f.x), se2c, se2d);
}
if ((se36 < 0.0))
{
(sca1 += (0.00120000006 * se2d));
}
float2 se37 = vec2_ctor((se2f.x / 0.0135000004), (se31 - 1.245));
float se38 = floor(se37.x);
float se39 = (0.0120000001 + ((0.0850000009 * pow(f_caso(vec2_ctor(se38, 3.70000005)), 1.39999998)) * exp((((-se38) * se38) * 0.0120000001))));
float se3a = step(0.239999995, frac(((se31 - 1.245) * 110.0)));
float se3b = ((((step(abs((se38 + 0.5)), 8.0) * step(0.180000007, frac(se37.x))) * step(0.0, se37.y)) * step(se37.y, se39)) * lerp(se3a, 0.75999999, smoothstep(2.0, 5.0, se2c)));
(se29 = lerp(se29, lerp(se2a, float3(0.850000024, 0.850000024, 0.850000024), (0.550000012 * smoothstep(0.0, 0.0900000036, se37.y))), (se3b * 0.920000017)));
(sc9c = lerp(sc9c, 0.479999989, se3b));
float se3c = abs(((se30 - 0.0280000009) - ((0.00999999978 * sin(((se31 * 60.0) + (se2f.x * 40.0)))) * 0.400000006)));
float se3d = ((smoothstep((0.0027999999 + se32), (0.0027999999 - se32), se3c) * step((1.33500004 + (0.0199999996 * step(0.0, se2f.x))), se31)) * step(se31, 1.47000003));
(se29 = lerp(se29, (float3(0.620000005, 0.620000005, 0.620000005) * (0.600000024 + (0.400000006 * step(0.5, frac((se31 * 260.0)))))), se3d));
(sca1 += ((0.00139999995 * se3d) * se2d));
}
return;
}
float3 se3e = se29;
bool se3f = (se2b == 2);
float se40 = sin(((_uvUvp.x + _uvUvp.y) * 8000.0));
(sca1 += (((4.99999987e-05 * se40) * se2d) * (1.0 - smoothstep(0.200000003, 0.600000024, se2c))));
if (se35)
{
float se41 = smoothstep(4.0, 7.0, se2c);
float se42 = max((((1.39199996 + ((0.620000005 * abs((se30 - 0.0520000011))) * step(0.0520000011, se30))) + (1.25 * max(0.0, (0.0520000011 - se30)))) - se31), (0.00400000019 - se30));
float se43 = (smoothstep(se32, (-se32), se42) * se41);
if ((se43 < 0.5))
{
if ((abs((se30 - 0.0160000008)) < 0.00899999961))
{
f_cuciCalzone(se29, (((0.0160000008 - se30) * 1000.0) + 2.0), se31, se2c, se2d);
}
(sca1 += ((0.000600000028 * smoothstep(0.0164999999, 0.0149999997, se30)) * se2d));
float se44 = ((se31 - 1.35500002) / 0.0780000016);
float se45 = floor((se44 + 0.5));
if ((se45 <= 0.0))
{
f_bottoncino(se29, vec2_ctor(se2f.x, ((se44 - se45) * 0.0780000016)), 0.0055999998, float3(0.74000001, 0.720000029, 0.660000026), se2d);
}
}
bool s135b = (!se3f);
if (s135b)
{
(s135b = (!se2e));
}
if (s135b)
{
float2 se46 = vec2_ctor((se30 - 0.0879999995), (se31 - 1.26199996));
float se47 = max((abs(se46.x) - 0.0460000001), max((se46.y - 0.0520000011), ((-0.0520000011 - se46.y) + ((0.00999999978 * abs(se46.x)) / 0.0460000001))));
float se48 = (se31 - (1.29200006 - (0.0120000001 * (1.0 - (abs(se46.x) / 0.0460000001)))));
if ((abs(se47) < 0.0120000001))
{
f_cuciCalzone(se29, ((-se47) * 1000.0), (se46.x + se46.y), se2c, se2d);
}
if ((se47 < 0.0))
{
(sca1 += (0.000699999975 * se2d));
if ((abs(se48) < 0.00999999978))
{
f_cuciCalzone(se29, (se48 * 1000.0), se46.x, se2c, se2d);
}
f_bottoncino(se29, (se46 - float2(0.0, 0.0370000005)), 0.00499999989, float3(0.74000001, 0.720000029, 0.660000026), se2d);
}
}
(se29 = lerp((se29 * (1.0 - (((0.419999987 * smoothstep(0.0130000003, 0.0, se42)) * (1.0 - se43)) * se41))), (se3e * 1.05999994), se43));
(sca1 += ((0.00159999996 * se43) * se2d));
}
else
{
bool s135c = (!se34);
if (s135c)
{
(s135c = (abs((se31 - 1.39199996)) < 0.0120000001));
}
if (s135c)
{
f_cuciCalzone(se29, ((1.39199996 - se31) * 1000.0), se2f.x, se2c, se2d);
}
}
if (se34)
{
if ((abs((se33 - 0.425000012)) < 0.0120000001))
{
f_cuciCalzone(se29, ((se33 - 0.425000012) * 1000.0), se2f.z, se2c, se2d);
}
if ((se33 > 0.425000012))
{
(sca1 += (0.000899999985 * se2d));
}
}
bool s135d = se3f;
if (s135d)
{
(s135d = (!se34));
}
if (s135d)
{
float se49 = (se30 - max(0.0, ((se31 - 1.16499996) * 0.419999987)));
float se4a = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, se31)) - se30);
float s135e = {0};
if (se35)
{
(s135e = min((se49 + ((0.000500000024 * step(se31, 1.16499996)) * 40.0)), se4a));
}
else
{
(s135e = se4a);
}
float se4b = s135e;
float se4c = smoothstep((-se32), se32, se4b);
if ((se31 < 1.16499996))
{
(se4b = se4a);
(se4c = smoothstep((-se32), se32, se4b));
}
float se4d = (abs((frac(((se30 + se31) * 95.0)) - 0.5)) * 2.0);
float se4e = (1.0 - smoothstep(1.5, 4.0, se2c));
float s135f = {0};
if (se35)
{
(s135f = ((0.860000014 + (0.219999999 * lerp(0.5, se4d, se4e))) + (0.159999996 * f_onde((se2f.xy * 300.0)))));
}
else
{
(s135f = 0.720000029);
}
float3 se4f = (se2a * s135f);
(se29 = lerp((se29 * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se4b)) * (1.0 - se4c)))), se4f, se4c));
float s1360 = {0};
if (se35)
{
(s1360 = ((9.99999975e-05 * se4d) * se4c));
}
else
{
(s1360 = 0.0);
}
(sca1 += (((0.00209999993 * se4c) + s1360) * se2d));
float s1361 = {0};
if (se35)
{
(s1361 = 0.899999976);
}
else
{
(s1361 = 0.5);
}
(sc9c = lerp(sc9c, s1361, se4c));
if ((se4c > 0.5))
{
if ((se4b < 0.0120000001))
{
f_cuciCalzone(se29, (se4b * 1000.0), se31, se2c, se2d);
}
if (se35)
{
bool s1363 = (se31 < 1.16499996);
if (s1363)
{
(s1363 = (se2f.x > -0.00400000019));
}
bool s1362 = s1363;
if (s1362)
{
(s1362 = (se2f.x < 0.0120000001));
}
if (s1362)
{
f_cuciCalzone(se29, ((se2f.x - 0.00200000009) * -1000.0), se31, se2c, se2d);
}
float se50 = ((se31 - 1.13999999) / 0.0480000004);
float se51 = floor((se50 + 0.5));
if ((se51 <= 0.0))
{
f_bottoncino(se29, vec2_ctor((se2f.x + 0.00600000005), ((se50 - se51) * 0.0480000004)), 0.00680000009, float3(0.460000008, 0.400000006, 0.300000012), se2d);
}
float se52 = ((se31 - 1.07500005) - (0.159999996 * (se30 - 0.0900000036)));
float se53 = (abs((se30 - 0.0920000002)) - 0.0359999985);
float se54 = max(se53, (abs(se52) - 0.00650000013));
(se29 = lerp(se29, ((se2a * 1.70000005) + 0.0120000001), smoothstep(se32, (-se32), se54)));
(se29 *= (1.0 - (0.5 * smoothstep((0.00219999999 + se32), 0.00079999998, abs(se54)))));
(sca1 += ((0.00079999998 * smoothstep(se32, (-se32), se54)) * se2d));
if ((se2f.x > 0.0))
{
float2 se55 = (vec2_ctor((se30 - 0.0939999968), (se31 - 1.09599996)) / float2(0.0149999997, 0.0140000004));
float se56 = max(((abs(se55.x) - 1.0) + (0.349999994 * se55.y)), max((-se55.y), ((se55.y - 1.0) + (0.5 * abs(sin((se55.x * 5.0)))))));
(se29 = lerp(se29, float3(0.720000029, 0.699999988, 0.660000026), smoothstep(0.0599999987, -0.0599999987, se56)));
}
}
else
{
float se57 = abs((se31 - 1.09500003));
(se29 = lerp(se29, (se2a * 1.04999995), smoothstep((0.0130000003 + se32), (0.0130000003 - se32), se57)));
if ((abs((se57 - 0.0130000003)) < 0.00800000038))
{
f_cuciCalzone(se29, ((0.0130000003 - se57) * 1000.0), se2f.x, se2c, se2d);
}
float se58 = max((abs((se30 - 0.0)) - 0.0140000004), (abs(se57) - 0.0170000009));
(se29 = lerp(se29, float3(0.400000006, 0.360000014, 0.280000001), smoothstep(se32, (-se32), (abs(se58) - 0.00219999999))));
}
}
if (se35)
{
float2 se59 = vec2_ctor(se30, (se31 - 1.39999998));
float se5a = max((se30 - 0.0500000007), ((abs(se59.y) - 0.00700000022) - (0.300000012 * se30)));
float se5b = (smoothstep(se32, (-se32), se5a) * smoothstep(4.0, 7.0, se2c));
float3 se5c = (float3(0.300000012, 0.0219999999, 0.0350000001) * (0.75 + (0.5 * smoothstep(0.0, 0.0500000007, se30))));
(se29 = lerp(se29, lerp(se5c, (se5c * 0.550000012), smoothstep(0.00899999961, 0.00600000005, se30)), se5b));
(sca1 += ((0.00319999992 * se5b) * se2d));
(sc9c = lerp(sc9c, 0.460000008, se5b));
}
}
}
void f_cuoioGente(inout float3 se5e, in float se5f, in float se60)
{
float3 se61 = _uvRest;
float3 se62 = {0.5, 0.430000007, 0.25};
float se63 = abs(se61.x);
float se64 = se61.y;
float se65 = max(0.00039999999, (se5f * 0.000600000028));
float se66 = (se61.z + 0.00400000019);
if ((se61.z > 0.0))
{
float se68 = max((se63 - 0.0719999969), (0.845000029 - se64));
bool s1364 = (abs(se68) < 0.0120000001);
if (s1364)
{
(s1364 = (se64 < 0.964999974));
}
if (s1364)
{
f_cuciCalzone(se5e, (se68 * -1000.0), (se64 + se61.x), se5f, se60);
}
bool s1365 = (se68 < 0.0);
if (s1365)
{
(s1365 = (se64 < 0.964999974));
}
if (s1365)
{
(sca1 += (0.00120000006 * se60));
}
f_bottoncino(se5e, vec2_ctor((se63 - 0.0599999987), (se64 - 0.948000014)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se60);
f_bottoncino(se5e, vec2_ctor((se63 - 0.0599999987), (se64 - 0.861999989)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se60);
{ for(int se69 = {0}; (se69 < 2); (se69++))
{
float2 s1366 = {0, 0};
if ((se69 == 0))
{
(s1366 = vec2_ctor(se63, (se64 - 0.90200001)));
}
else
{
(s1366 = vec2_ctor((se63 - 0.108000003), (se64 - 0.800000012)));
}
float2 se6a = s1366;
float se6b = length(se6a);
float se6c = atan_emu(se6a.y, se6a.x);
float se6d = (se6b - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((se6c * 3.0)))))));
float se6e = (smoothstep(se65, (-se65), se6d) * (0.720000029 + ((0.280000001 * step(0.5, frac((se6b * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, se5f)))));
float2 se6f = vec2_ctor((abs(se6a.x) - 0.0379999988), ((se6a.y + (0.100000001 * abs(se6a.x))) - 0.00400000019));
float se70 = min((abs(se6f.y) - 0.00120000006), (length(vec2_ctor((mod_emu((se6f.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(se6f.y) - 0.00549999997))) - 0.00319999992));
(se6e = max(se6e, (smoothstep(se65, (-se65), max(se70, (abs(se6f.x) - 0.0170000009))) * float_ctor((se69 == 0)))));
(se5e = lerp(se5e, se62, (se6e * 0.850000024)));
(se5e = lerp(se5e, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + se65), (0.00549999997 - se65), se6b)));
(sca1 += ((0.00079999998 * se6e) * se60));
}
}
}
if ((se63 > 0.100000001))
{
float se71 = abs(se66);
bool s1367 = (se71 < 0.0120000001);
if (s1367)
{
(s1367 = (se64 > 0.560000002));
}
if (s1367)
{
f_cuciCalzone(se5e, (se66 * 1000.0), se64, se5f, se60);
}
float se72 = ((se64 - 0.5) / 0.0130000003);
float se73 = ((step(0.0, se72) * step(se72, 6.0)) * step(se71, 0.0109999999));
float se74 = abs((((abs((frac(se72) - 0.5)) * 2.0) * 0.0109999999) - se71));
(se5e = lerp(se5e, (se62 * 1.10000002), (se73 * smoothstep((0.00139999995 + se65), (0.00139999995 - se65), se74))));
(sca1 += (((0.00079999998 * se73) * smoothstep(0.00200000009, 0.00079999998, se74)) * se60));
}
float se75 = smoothstep(0.449999988, 0.800000012, f_onde(((se61.xy * 14.0) + (se61.z * 9.0))));
(sc9c = clamp((sc9c - (0.159999996 * se75)), 0.379999995, 0.949999988));
(se5e *= (0.930000007 + (0.159999996 * se75)));
}
float3 f_mimeticaGente(in float3 se77, in float3 se78)
{
float3 se79 = _uvRest;
float2 se7a = vec2_ctor(((atan_emu(se79.x, (se79.z + 0.00999999978)) * 0.170000002) + (se79.x * 0.5)), se79.y);
float se7b = (f_onde((se7a * 90.0)) * 0.100000001);
float se7c = (f_onde((se7a * float2(13.0, 19.0))) + se7b);
float se7d = (f_onde(((se7a * float2(17.0, 24.0)) + 31.0)) + se7b);
float se7e = (f_onde(((se7a * float2(24.0, 33.0)) + 73.0)) + se7b);
float3 se7f = se77;
(se7f = lerp(se7f, ((se77 * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, se7d)));
(se7f = lerp(se7f, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, se7c)));
return lerp(se7f, (se78 * 0.449999988), smoothstep(0.75999999, 0.774999976, se7e));
}
void f_divisaGente_int(inout float3 se81, in int se82, in float se83, in float se84)
{
float3 se85 = _uvRest;
float3 se86 = {0.519999981, 0.550000012, 0.579999983};
float se87 = abs(se85.x);
float se88 = se85.y;
float se89 = max(0.00039999999, (se83 * 0.000600000028));
float se8a = ((((se87 - 0.209999993) * 0.694999993) - ((se88 - 1.42799997) * 0.703000009)) + (se85.z * 0.149000004));
float se8b = (1.0 - smoothstep(2.0, 6.0, se83));
bool se8c = (_uvUvp.y > 0.644999981);
if ((se82 == 0))
{
float se8d = max((abs((se8a - 0.335000008)) - 0.0520000011), (abs((se85.z + 0.0120000001)) - 0.075000003));
float se8e = max((abs(((se88 - 1.40499997) + (0.25 * (se87 - 0.100000001)))) - 0.0280000009), (abs((se87 - 0.104999997)) - 0.0500000007));
float s1368 = {0};
if (se8c)
{
(s1368 = (smoothstep(se89, (-se89), se8d) * step(se85.z, 0.0199999996)));
}
else
{
float s1369 = {0};
if ((se85.z > 0.0))
{
(s1369 = 0.0);
}
else
{
(s1369 = smoothstep(se89, (-se89), se8e));
}
(s1368 = s1369);
}
float se8f = s1368;
float s136a = {0};
if (se8c)
{
(s136a = se8a);
}
else
{
(s136a = se88);
}
float se90 = s136a;
float se91 = (abs((frac((se90 * 72.0)) - 0.5)) * 2.0);
(se81 *= (1.0 - (((se8f * se8b) * 0.340000004) * smoothstep(0.720000029, 1.0, se91))));
(sca1 += (((se8f * 0.0013) * (1.0 - (se91 * se91))) * se84));
bool s136c = se8c;
if (s136c)
{
(s136c = (abs(se8d) < 0.00999999978));
}
bool s136b = s136c;
if (s136b)
{
(s136b = (se85.z < 0.0199999996));
}
if (s136b)
{
f_cuciCalzone(se81, ((-se8d) * 1000.0), se8a, se83, se84);
}
bool s136d = (!se8c);
if (s136d)
{
(s136d = (se85.z > 0.0));
}
if (s136d)
{
float se92 = max((abs(((se87 - 0.0460000001) - (0.300000012 * (se88 - 1.46200001)))) - 0.00949999969), (abs((se88 - 1.46200001)) - 0.0160000008));
float se93 = smoothstep(se89, (-se89), se92);
(se81 = lerp(se81, (se86 * (0.720000029 + ((0.400000006 * step(0.5, frac(((se88 + se87) * 420.0)))) * se8b))), se93));
(sc9d = lerp(sc9d, 0.5, se93));
(sc9c = lerp(sc9c, 0.349999994, se93));
(sca1 += ((0.00120000006 * se93) * se84));
float2 se94 = vec2_ctor((se85.x - 0.0879999995), (se88 - 1.31900001));
float se95 = max((abs(se94.x) - 0.0460000001), (abs(se94.y) - 0.00850000046));
float se96 = smoothstep(se89, (-se89), se95);
(se81 = lerp(se81, (se81 * 0.449999988), se96));
float se97 = (((step(0.300000012, frac((se94.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((se94.x * 150.0)), 2.0)))) * step(abs(se94.y), 0.00419999985)) * step(abs(se94.x), 0.0359999985));
(se81 = lerp(se81, float3(0.660000026, 0.660000026, 0.660000026), (((se96 * se97) * 0.800000012) * se8b)));
if ((abs(se95) < 0.00600000005))
{
f_cuciCalzone(se81, ((-se95) * 1000.0), (se94.x + se94.y), se83, se84);
}
}
}
else
{
float se98 = abs((se88 - 0.335000008));
float se99 = smoothstep((0.0135000004 + se89), (0.0135000004 - se89), se98);
(se81 = lerp(se81, (se86 * (0.860000014 + ((0.219999999 * step(0.5, frac((((se87 + se85.z) + se88) * 260.0)))) * se8b))), se99));
(sc9c = lerp(sc9c, 0.360000014, se99));
(sc9b *= (1.0 - se99));
if ((abs((se98 - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(se81, ((0.0135000004 - se98) * 1000.0), (se85.x + se85.z), se83, se84);
}
}
}
float f_coperto(in float3 se9f, in float sea0)
{
float sea1 = abs(se9f.x);
float sea2 = (((sea1 - 0.209999993) * 0.694999993) - ((se9f.y - 1.42799997) * 0.703000009));
float sea3 = (((sea1 - 0.209999993) * 0.703000009) + ((se9f.y - 1.42799997) * 0.694999993));
bool s136e = (sea2 > 0.0149999997);
if (s136e)
{
(s136e = (sea3 > -0.115000002));
}
bool sea4 = s136e;
bool s136f = sea4;
if (s136f)
{
(s136f = (se9f.x < 0.0));
}
if (s136f)
{
return (sea2 - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, sea0))));
}
if (sea4)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, sea0)) - sea2) - 0.0199999996);
}
float sea5 = atan_emu(se9f.x, (-se9f.z));
float sea6 = max(0.100000001, length(se9f.xz));
float sea7 = smoothstep(0.860000014, 1.0, sea0);
float sea8 = ((se9f.y - 0.800000012) / 0.720000029);
float sea9 = lerp(0.620000005, 0.0, smoothstep((sea8 - 0.100000001), (sea8 + 0.219999999), (sea7 * 1.25)));
float seaa = (3.14159989 - sea9);
if ((sea5 < 0.0))
{
return ((sea5 + lerp(1.35000002, seaa, smoothstep(0.200000003, 0.419999987, sea0))) * sea6);
}
return ((lerp(-0.400000006, seaa, smoothstep(0.300000012, 0.839999974, sea0)) - sea5) * sea6);
}
void f_copreVia_int_int(in int seac, in int sead)
{
if ((_uvPortato > 0.5))
{
bool s1370 = (_uvCopre.y < 0.999000013);
if (s1370)
{
(s1370 = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s1370)
{
discard;
}
return;
}
bool s1378 = (_uvCopre.y > 0.00999999978);
if (s1378)
{
(s1378 = (_uvCopre.w > 0.5));
}
bool s1377 = s1378;
if (s1377)
{
(s1377 = (sead != 8));
}
bool s1376 = s1377;
if (s1376)
{
(s1376 = (sead != 20));
}
bool s1375 = s1376;
if (s1375)
{
(s1375 = (sead != 6));
}
bool s1374 = s1375;
if (s1374)
{
(s1374 = (seac != 3));
}
bool s1373 = s1374;
if (s1373)
{
(s1373 = (seac != 12));
}
bool s1372 = s1373;
if (s1372)
{
bool s1379 = (_uvChi.x > 24.5);
if (s1379)
{
(s1379 = (_uvChi.x < 44.5));
}
(s1372 = (!s1379));
}
bool s1371 = s1372;
if (s1371)
{
bool s137a = (_uvChi.x > 44.5);
if (s137a)
{
(s137a = (_uvChi.x < 49.5));
}
(s1371 = (!s137a));
}
if (s1371)
{
float seae = abs(_uvRest.x);
float seaf = (((seae - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float seb0 = (((seae - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s137b = (seaf > 0.0149999997);
if (s137b)
{
(s137b = (seb0 > -0.115000002));
}
bool seb1 = s137b;
bool s137d = {0};
if (seb1)
{
(s137d = (seaf < 0.460000008));
}
else
{
bool s137e = (_uvRest.y > 0.899999976);
if (s137e)
{
bool s137f = (_uvRest.y < 1.42499995);
if ((!s137f))
{
bool s1380 = (seae > 0.104999997);
if (s1380)
{
(s1380 = (_uvRest.y < 1.52999997));
}
(s137f = s1380);
}
(s137e = s137f);
}
(s137d = s137e);
}
bool s137c = s137d;
if (s137c)
{
(s137c = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s137c)
{
discard;
}
}
bool s1383 = (_uvEsce > (max(0.0, (0.699999988 - _uvCopre.x)) * 0.150000006));
if (s1383)
{
(s1383 = (_uvCopre.x > 0.449999988));
}
bool s1382 = s1383;
if (s1382)
{
bool s1384 = (sead == 20);
if ((!s1384))
{
bool s1385 = (_uvChi.x > 34.5);
if (s1385)
{
(s1385 = (_uvChi.x < 39.5));
}
(s1384 = s1385);
}
(s1382 = s1384);
}
bool s1381 = s1382;
if (s1381)
{
(s1381 = (_uvRest.y > 1.5));
}
if (s1381)
{
discard;
}
bool s1389 = (_uvCopre.x > 0.819999993);
if (s1389)
{
(s1389 = (sead == 20));
}
bool s1388 = s1389;
if (s1388)
{
(s1388 = (_uvChi.x < 9.5));
}
bool s1387 = s1388;
if (s1387)
{
(s1387 = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s1386 = s1387;
if (s1386)
{
(s1386 = (_uvRest.y > 1.39999998));
}
if (s1386)
{
discard;
}
}
float f_rumore3(in float3 seb3)
{
float3 seb4 = floor(seb3);
float3 seb5 = (seb3 - seb4);
(seb5 = ((seb5 * seb5) * (3.0 - (2.0 * seb5))));
int3 seb6 = (ivec3_ctor(seb4) & 31);
float4 seb7 = lerp(gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((seb6.x + (seb6.z * 32)), (seb6.y + 1152)), 0), gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((seb6.x + (((seb6.z + 1) & 31) * 32)), (seb6.y + 1152)), 0), seb5.z);
float2 seb8 = lerp(seb7.xz, seb7.yw, seb5.x);
return lerp(seb8.x, seb8.y, seb5.y);
}
float f_cas3(in float3 seba)
{
(seba = frac((seba * float3(0.103100002, 0.103, 0.0973000005))));
(seba += dot(seba, (seba.yxz + 33.3300018)));
return frac(((seba.x + seba.y) * seba.z));
}
float f_grumi(in float3 sebc)
{
return f_rumore3(sebc);
}
float f_fiocco(in float3 sebe, in float sebf)
{
float3 sec0 = floor(sebe);
float3 sec1 = (frac(sebe) - 0.5);
float sec2 = f_cas3((sec0 + 7.0));
float3 sec3 = ((vec3_ctor(f_cas3((sec0 + 11.0)), f_cas3((sec0 + 23.0)), f_cas3((sec0 + 37.0))) - 0.5) * 0.5);
float s138a = {0};
if ((sec2 < sebf))
{
(s138a = smoothstep((0.119999997 + ((0.25999999 * sec2) / max(sebf, 0.00999999978))), 0.0599999987, length((sec1 - sec3))));
}
else
{
(s138a = 0.0);
}
return s138a;
}
float f_versoPolso()
{
return smoothstep(0.0949999988, 0.0469999984, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))));
}
float4 f_tinta(in float sec6)
{
float4 sec7 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + sec6) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(sec7.xyz = pow(sec7.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return sec7;
}
float4 f_cella_int(in int sec9)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sec9, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 secb)
{
float secc = (abs(secb.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - secb.y)) / 0.800000012)));
float secd = ((secb.y - (0.289999992 * secc)) + ((0.159999996 * secb.z) * sign(secb.x)));
float sece = ((secb.y - (0.439999998 * secc)) + (0.150000006 * secb.z));
float secf = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((secd - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((secd - 0.259000003))))));
float sed0 = smoothstep(-0.0599999987, 0.0799999982, secc);
return (((smoothstep(0.140000001, 0.180000007, secb.y) * secf) + ((0.00219999999 * sed0) * (1.0 - smoothstep(0.0, 0.0820000023, abs((sece - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sed0))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((secb.y + (0.430000007 * secc)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 sed2)
{
float sed3 = abs(sed2.x);
float s138b = {0};
if ((sed2.x < 0.0))
{
(s138b = -1.0);
}
else
{
(s138b = 1.0);
}
float sed4 = s138b;
float sed5 = (f_storto((sed2 * 0.800000012)) + (0.349999994 * sed4));
float3 sed6 = (vec3_ctor(sed3, sed2.yz) - float3(0.209999993, 1.42799997, 0.0));
float sed7 = dot(sed6, float3(0.694999993, -0.703000009, 0.149000004));
float sed8 = smoothstep(0.165000007, 0.234999999, (sed3 - (max(0.0, (sed2.y - 1.39999998)) * 0.5)));
float s138c = {0};
if ((sed2.z > 0.0))
{
(s138c = 1.0);
}
else
{
(s138c = -0.699999988);
}
float sed9 = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, sed2.y)) * smoothstep(1.24000001, 1.08000004, sed2.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, sed3)))) * f_cresta((((sed2.y + ((0.180000007 * sed3) * s138c)) / 0.0719999969) + (0.449999988 * sed5))));
float seda = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sed7)) * smoothstep(0.5, 0.439999998, sed7)) * f_cresta((((sed7 + (0.0299999993 * sin((atan_emu(sed6.z, (sed6.x + sed6.y)) + sed4)))) / 0.0659999996) + (0.400000006 * sed5))));
return lerp(sed9, seda, sed8);
}
float f_viva_int(in int sedc, in float sedd)
{
int s138d = {0};
if ((_uvRest.x < 0.0))
{
(s138d = 1);
}
else
{
(s138d = 0);
}
int sede = s138d;
float3 sedf = _uvRest;
bool see0 = (sedc == 3);
float see1 = abs(sedf.x);
float see2 = {0.0};
int s138e = {0};
if (see0)
{
(s138e = 212);
}
else
{
(s138e = 196);
}
float4 see3 = f_cella_int((s138e + sede));
int s138f = {0};
if (see0)
{
(s138f = 194);
}
else
{
(s138f = 192);
}
float4 see4 = f_cella_int((s138f + sede));
bool s1390 = see0;
if ((!s1390))
{
(s1390 = (see1 > 0.25));
}
if (s1390)
{
int s1391 = {0};
if (see0)
{
(s1391 = 210);
}
else
{
(s1391 = 208);
}
float s1392 = {0};
if (see0)
{
(s1392 = 0.0799999982);
}
else
{
(s1392 = 0.0579999983);
}
float s1393 = {0};
if (see0)
{
(s1393 = 1.0);
}
else
{
(s1393 = smoothstep(0.25, 0.289999992, see1));
}
(see2 = (f_pSnodo(sedf, see4.xyz, normalize((see4.xyz - see3.xyz)), f_cella_int((s1391 + sede)).xyz, see4.w, s1392, sedd) * s1393));
}
if (see0)
{
float s1394 = {0};
bool s1395 = (_uvChi.x > 24.5);
if (s1395)
{
(s1395 = (_uvChi.x < 29.5));
}
if (s1395)
{
(s1394 = f_pGamba_float4(sedf, vec4_ctor(see4.xyz, (see4.w * (1.0 - (0.850000024 * smoothstep(10.0, 14.0, length(_uvViewPosition)))))), sedd));
}
else
{
(s1394 = 0.0);
}
(see2 += ((f_pAnca_float4(sedf, see3, sedd) * smoothstep(0.860000014, 0.800000012, sedf.y)) + s1394));
}
else
{
if ((see1 < 0.340000004))
{
(see2 += ((f_pSpalla_float4(sedf, see3, sedd) * smoothstep(0.340000004, 0.289999992, see1)) + (f_pVita_float4(sedf, f_cella_int(214), sedd) * smoothstep(0.239999995, 0.200000003, see1))));
}
}
return see2;
}
float4 f_grezza(in float see6)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((see6 + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 see8)
{
return pow(see8.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 seea)
{
float3 seeb = frac((vec3_ctor(seea.xyx) * 0.103100002));
(seeb += dot(seeb, (seeb.yzx + 33.3300018)));
return frac(((seeb.x + seeb.y) * seeb.z));
}
float f_onde(in float2 seed)
{
float2 seee = floor(seed);
float2 seef = (seed - seee);
(seef = ((seef * seef) * (3.0 - (2.0 * seef))));
float4 sef0 = gl_texture2DFetch(_uscritte, ((ivec2_ctor(seee) & 511) + int2(0, 1536)), 0);
float2 sef1 = lerp(sef0.xz, sef0.yw, seef.x);
return lerp(sef1.x, sef1.y, seef.y);
}
float f_norve(in float2 sef3)
{
float2 sef4 = floor((abs((frac(sef3) - 0.5)) * 17.0));
float sef5 = (sef4.x + sef4.y);
float sef6 = (((step(sef5, 7.5) * step(0.5, abs((sef4.x - sef4.y)))) * step(1.5, abs((sef5 - 4.0)))) + step(sef5, 0.5));
return clamp((sef6 + (step(abs((sef5 - 8.0)), 0.400000006) * step(sef4.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int sef8, in float2 sef9, in float2 sefa, in float sefb)
{
float2 sefc = (((sef9 - sefa) / vec2_ctor(sefb, (sefb * 0.125))) + 0.5);
float2 sefd = vec2_ctor(((sefc.x + float_ctor_int((sef8 % 2))) * 0.5), (1.0 - (((float_ctor_int((sef8 / 2)) + 1.0) - sefc.y) / 16.0)));
(sefd.y *= 0.5);
float2 sefe = (float2(0.5, 0.03125) * (1.0 - _uuPassoStampa));
float2 seff = gl_texture2DGrad(_uscritte, sefd, (ddx(sefc) * sefe), (ddy(sefc) * sefe)).xy;
float2 s1396 = {0, 0};
bool s1399 = (sefc.x < 0.0);
if ((!s1399))
{
(s1399 = (sefc.x > 1.0));
}
bool s1398 = s1399;
if ((!s1398))
{
(s1398 = (sefc.y < 0.0299999993));
}
bool s1397 = s1398;
if ((!s1397))
{
(s1397 = (sefc.y > 0.970000029));
}
if (s1397)
{
(s1396 = float2(0.0, 0.0));
}
else
{
(s1396 = seff);
}
return s1396;
}
float3 f_fibraCapelli(in float sf01, in float sf02, in float sf03, in float sf04, in float sf05, in float sf06)
{
float sf07 = (sf03 * 2.39996004);
float sf08 = sin((sf07 + (sf02 * (5.30000019 + (3.9000001 * sf05)))));
float sf09 = (((sf01 * sf06) * (1.60000002 + (frac((sf03 * 0.617999971)) * 0.600000024))) + (sf08 * 0.340000004));
float sf0a = fwidth(sf09);
float sf0b = (sf04 * (1.0 - smoothstep(0.180000007, 0.639999986, sf0a)));
if ((sf0b < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sf0c = (1.0 - smoothstep(0.064000003, 0.239999995, sf0a));
float sf0d = ((sf09 * 6.28318501) + sf07);
float sf0e = sin(sf0d);
float sf0f = sin(((2.71000004 * sf0d) + (sf02 * 2.5999999)));
float sf10 = (((sf0e * 0.209999993) + ((sf0c * 0.104999997) * sf0f)) * sf0b);
return vec3_ctor((1.0 + sf10), (sf0b * ((0.239999995 * cos(sf0d)) + ((sf0c * 0.0900000036) * sf0f))), (sf0b * ((0.270000011 * sf08) + (0.159999996 * sf0e))));
}
float3 f_irideGente(in float3 sf12, in float3 sf13, in float2 sf14, in float sf15, in float sf16)
{
float2 sf17 = (sf14 - float2(0.262699991, 0.932200015));
float sf18 = length(sf17);
float sf19 = dot(sf12, float3(0.330000013, 0.330000013, 0.330000013));
float sf1a = (1.0 - smoothstep(1.70000005, 5.0, sf15));
float3 sf1b = (lerp(vec3_ctor(dot(sf13, float3(0.300000012, 0.550000012, 0.150000006))), sf13, 0.860000014) * ((sf19 * 3.0) + 0.0700000003));
float sf1c = max(length(fwidth(sf17)), 9.99999975e-05);
bool s139a = (sf1a > 0.00999999978);
if (s139a)
{
(s139a = (sf18 < 0.0219999999));
}
if (s139a)
{
float sf1d = (0.5 + (0.5 * clamp((sf17.y * 53.0), -1.0, 1.0)));
float sf1e = (1.0 - smoothstep(0.000449999992, 0.0027999999, sf1c));
float sf1f = atan_emu(sf17.y, (sf17.x + 9.99999997e-07));
float sf20 = ((sf1f * 41.0) + (2.0 * sin(((11.0 * sf1f) + (sf18 * 360.0)))));
float sf21 = ((0.189999998 * sin(sf20)) + (0.109999999 * sin(((65.0 * sf1f) + (sf18 * 437.0)))));
float sf22 = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sf18 - 0.0109999999) + (0.0013 * sin((sf1f * 14.0)))))));
(sf1b *= (1.0 + (sf1a * (((sf1d - 0.5) * 0.340000004) + (sf1e * (sf21 + (0.109999999 * sf22)))))));
}
float sf23 = smoothstep(0.0219999999, 0.0599999987, abs(sf17.x));
float3 sf24 = (sf12 * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sf23));
(sf12 = lerp(sf24, sf1b, (1.0 - smoothstep(0.0175000001, 0.0205000006, sf18))));
(sf12 = lerp(sf12, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sf18))));
(sf12 *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sf18) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sf18)))));
(sf12 *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sf17.y)) * lerp(1.0, 0.720000029, sf23)));
return (sf12 * (1.0 - ((0.270000011 * sf1a) * smoothstep(0.129999995, 0.5, sf16))));
}
void f_arcoGente(in float2 sf26, in float sf27, in float sf28, in float sf29, inout float sf2a, inout float sf2b, inout float sf2c)
{
float2 sf2d = (vec2_ctor(abs((sf26.x - 0.5)), sf26.y) * 1024.0);
float sf2e = max(fwidth(sf2d.x), fwidth(sf2d.y));
bool s139c = (sf2d.y < 192.0);
if ((!s139c))
{
(s139c = (sf2d.y > 338.0));
}
bool s139b = s139c;
if ((!s139b))
{
(s139b = (sf2d.x > 153.0));
}
if (s139b)
{
return;
}
float sf2f = ((1.0 - smoothstep(1.39999998, 4.30000019, sf29)) * (1.0 - smoothstep(1.20000005, 4.0, sf2e)));
if ((sf2f < 0.00100000005))
{
return;
}
float sf30 = (smoothstep(13.0, 38.0, sf2d.x) * (1.0 - smoothstep(95.0, 126.0, sf2d.x)));
float sf31 = (sf2d.x - 71.0);
float sf32 = ((sf2d.y - 253.0) - ((0.00600000005 * sf31) * sf31));
float sf33 = ((1.0 - smoothstep(2.0, 10.0, abs(sf32))) * sf30);
float sf34 = ((sf2d.y - 274.0) - ((0.00999999978 * sf31) * sf31));
float sf35 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sf34))) * sf30);
float sf36 = smoothstep(0.25, 4.0, abs(sf27));
float sf37 = (sf2d.x - 109.0);
float sf38 = (smoothstep(95.0, 114.0, sf2d.x) * (1.0 - smoothstep(119.0, 150.0, sf2d.x)));
float sf39 = (sf2d.y - 296.0);
float sf3a = (sf38 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sf39 - (0.439999998 * sf37))), abs(((sf39 + (0.239999995 * sf37)) + 5.0))))));
float sf3b = ((((1.0 - smoothstep(1.0, 4.0, abs(((sf2d.x - 10.0) - ((sf2d.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sf2d.y)) * (1.0 - smoothstep(247.0, 266.0, sf2d.y))) * smoothstep(0.100000001, 2.0, (-sf27)));
float sf3c = (((0.550000012 * sf35) + (sf3a * ((0.360000014 * sf28) + (0.639999986 * sf36)))) + (sf3b * 0.819999993));
(sf2a += (sf2f * ((0.000319999992 * sf33) - (0.000239999994 * sf3c))));
(sf2b += (sf2f * ((0.0759999976 * sf33) - (0.0340000018 * sf35))));
(sf2c *= (1.0 - ((0.0799999982 * sf2f) * sf3c)));
}
float f_peli(in float2 sf3f, in float sf40)
{
float2 sf41 = floor(sf3f);
float2 sf42 = frac(sf3f);
float sf43 = {0.0};
{ for(int sf44 = {-1}; (sf44 < 2); (sf44++))
{
{ for(int sf45 = {-1}; (sf45 < 1); (sf45++))
{
float2 sf46 = vec2_ctor(float_ctor_int(sf44), float_ctor_int(sf45));
float2 sf47 = (sf41 + sf46);
if ((f_caso((sf47 + 3.0)) > sf40))
{
continue;
}
float2 sf48 = ((sf42 - sf46) - vec2_ctor(f_caso(sf47), (f_caso((sf47 + 17.0)) * 0.600000024)));
float sf49 = sf48.y;
bool s139d = (sf49 < 0.0);
if ((!s139d))
{
(s139d = ((sf49 > 1.10000002) + false));
}
if (s139d)
{
continue;
}
float sf4a = ((f_caso((sf47 + 31.0)) - 0.5) * 0.899999976);
(sf43 = (max(sf43, smoothstep((0.100000001 * (1.14999998 - sf49)), (0.0299999993 * (1.14999998 - sf49)), abs((sf48.x - ((sf4a * sf49) * sf49))))) + 0.0));
}
}
}
}
return sf43;
}
float f_segmento(in float2 sf4c, in float2 sf4d, in float2 sf4e)
{
float2 sf4f = (sf4c - sf4d);
float2 sf50 = (sf4e - sf4d);
return length((sf4f - (sf50 * clamp((dot(sf4f, sf50) / dot(sf50, sf50)), 0.0, 1.0))));
}
float3 f_grana(in float2 sf52)
{
float2 sf53 = ((sf52 * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sf54 = ddx(sf52);
float2 sf55 = ddy(sf52);
float2 sf56 = abs(((frac(sf53) * 2.0) - 1.0));
float3 sf57 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf56.x)), (0.0199999996 + (0.129999995 * sf56.y)), 0.0), (sf54 * float2(1.44000006, 1.20000005)), (sf55 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sf53 = ((sf52 * float2(2.0999999, 11.0)) + 0.370000005));
(sf56 = abs(((frac(sf53) * 2.0) - 1.0)));
float3 sf58 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf56.x)), (0.0199999996 + (0.129999995 * sf56.y)), 1.0), (sf54 * float2(3.79999995, 2.9000001)), (sf55 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sf57, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sf58, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sf5a, in float sf5b)
{
float3 sf5c = _uvRest;
float sf5d = (_uvUvp.x * 0.0500000007);
float4 sf5f = f_grezza(50.0);
float3 sf60 = f_lin_float4(sf5f);
float3 sf61 = f_lin_float4(f_grezza(51.0));
bool s139e = (sf5c.y > 1.33500004);
if ((!s139e))
{
bool s139f = (sf5c.z < 0.0);
if (s139f)
{
(s139f = (sf5c.y > 1.26400006));
}
(s139e = s139f);
}
bool sf62 = s139e;
if (sf62)
{
(sf5d = min(sf5d, 0.00300000003));
}
float s13a0 = {0};
if ((sf5c.y < 1.10000002))
{
(s13a0 = (atan_emu(sf5c.x, sf5c.z) * 0.150000006));
}
else
{
(s13a0 = (atan_emu(sf5c.x, sf5c.z) * 0.135000005));
}
float sf63 = s13a0;
float sf64 = (sf5c.y + (0.00109999999 * sin(((sf5c.x * 60.0) + 1.0))));
float sf65 = (max(fwidth(sf63), fwidth(sf64)) * 1000.0);
float sf66 = ((abs((frac((sf64 / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sf67 = max(fwidth(sf64), 0.000199999995);
float s13a1 = {0};
if (sf62)
{
(s13a1 = 0.0);
}
else
{
(s13a1 = 1.0);
}
float sf68 = ((smoothstep((-sf67), sf67, sf66) * step(0.5, sf5f.w)) * s13a1);
(sf5a = lerp(sf60, sf61, sf68));
float sf69 = (1.0 - smoothstep(0.349999994, 1.10000002, sf65));
float sf6a = ((sin(((sf63 * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sf6b = ((sin((((sf64 * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sf63 * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sf5a *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sf6a)) + (0.0500000007 * sf6b)), sf69));
(sca1 += (((sf6a * 9.99999975e-05) + (sf6b * 3.9999999e-05)) * sf69));
float sf6c = max(fwidth(sf5d), 0.000119999997);
float s13a2 = {0};
if (sf62)
{
(s13a2 = 0.0);
}
else
{
(s13a2 = 1.0);
}
float sf6d = (smoothstep((0.00680000009 + sf6c), (0.00680000009 - sf6c), sf5d) * s13a2);
(sf5a = lerp(sf5a, (sf60 * 0.939999998), sf6d));
float s13a3 = {0};
if (sf62)
{
(s13a3 = 0.0);
}
else
{
(s13a3 = 1.0);
}
(sca1 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sf5d)) * s13a3));
float sf6e = (1.0 - smoothstep(0.000199999995, 0.000699999975, fwidth(sf5d)));
float sf6f = (step(0.319999993, frac((((sf63 + sf64) * 1000.0) / 2.5999999))) * sf6e);
if ((!sf62))
{
float sf70 = smoothstep(0.000380000012, 0.000180000003, abs((sf5d - 0.00520000001)));
float sf71 = smoothstep(0.000380000012, 0.000180000003, abs((sf5d - 0.00359999994)));
(sf5a = lerp(sf5a, min(float3(1.0, 1.0, 1.0), ((sf60 * 1.25) + 0.0299999993)), ((max(sf70, sf71) * sf6f) * 0.800000012)));
(sca1 -= ((max(sf70, sf71) * 0.000159999996) * sf6e));
(sf5a *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sf5d - 0.00700000022))))));
}
float s13a4 = {0};
if (sf62)
{
(s13a4 = 0.0);
}
else
{
(s13a4 = 1.0);
}
float sf72 = (((f_onde(vec2_ctor((sf63 * 34.0), (sf64 * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sf5d)) * s13a4);
(sca1 += (sf72 * 0.000699999975));
(sf5a *= (1.0 + (sf72 * 0.100000001)));
float4 sf73 = f_grezza(54.0);
(sc9c = lerp(0.620000005, 0.400000006, sf73.x));
(sf5a *= (1.0 - (0.159999996 * sf73.x)));
(sc9e = 1.0);
(sc9b = 1.0);
(sc9f = 0.119999997);
}
void f_pelleNuda(inout float3 sf75, in float sf76)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sf75, sf76);
return;
}
float4 sf77 = f_grezza(54.0);
bool sf78 = (sf77.w > 0.5);
float3 sf79 = _uvRest;
float sf7a = abs(sf79.x);
float sf7b = (1.0 - smoothstep(3.0, 7.0, sf76));
float s13a5 = {0};
if ((sf79.x < 0.0))
{
(s13a5 = -1.0);
}
else
{
(s13a5 = 1.0);
}
float sf7c = s13a5;
bool s13a6 = ((sf7a - (max(0.0, (sf79.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s13a6)
{
(s13a6 = (sf79.y > 0.949999988));
}
bool sf7d = s13a6;
float3 sf7e = (vec3_ctor(sf7a, sf79.y, sf79.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sf7f = (vec3_ctor(sf7a, sf79.y, sf79.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sf80 = {0.720000029, -0.693000019, 0.0219999999};
float3 sf81 = {0.633000016, -0.680000007, 0.370000005};
float sf82 = min(0.28580001, dot(sf7e, sf80));
float sf83 = max(0.0, dot(sf7f, sf81));
float3 sf84 = (sf7e - (sf80 * sf82));
(sf7f -= (sf81 * sf83));
if ((dot(sf7f, sf7f) < dot(sf84, sf84)))
{
(sf84 = sf7f);
(sf82 = (0.28580001 + sf83));
}
float sf85 = atan_emu(dot(sf84, float3(0.711000025, 0.703000009, 0.0)), sf84.z);
float2 s13a7 = {0, 0};
if (sf7d)
{
(s13a7 = vec2_ctor((sf85 * 0.0450000018), sf82));
}
else
{
float2 s13a8 = {0, 0};
if ((sf79.y < 0.800000012))
{
(s13a8 = vec2_ctor((atan_emu((sf7a - 0.100000001), sf79.z) * 0.0599999987), sf79.y));
}
else
{
(s13a8 = vec2_ctor((atan_emu(sf79.x, sf79.z) * 0.159999996), sf79.y));
}
(s13a7 = s13a8);
}
float2 sf86 = s13a7;
float s13a9 = {0};
if (sf7d)
{
(s13a9 = smoothstep(0.547999978, 0.469999999, sf82));
}
else
{
(s13a9 = 1.0);
}
float s13aa = {0};
bool s13ab = (sf79.y > 1.39999998);
if (s13ab)
{
(s13ab = (!sf7d));
}
if (s13ab)
{
(s13aa = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sf79.z)) * 0.340000004)) - sf79.y)));
}
else
{
(s13aa = 1.0);
}
float sf87 = (s13a9 * s13aa);
float3 sf88 = sf75;
float sf89 = f_onde(((sf79.xy * 21.0) + (sf79.z * 17.0)));
float sf8a = f_onde(((sf86 * 260.0) + 3.0));
float sf8b = (f_onde(((sf79.xy * 95.0) + (sf79.z * 60.0))) - 0.5);
(sf75 *= (1.0 + (sf8b * float3(0.0500000007, 0.109999999, 0.109999999))));
(sf75 *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sf89));
(sf75 *= (0.985000014 + (0.0299999993 * sf8a)));
float sf8c = {0.0};
if (sf7d)
{
float s1495 = (((sf82 - 0.287999988) + (0.0199999996 * (sf89 - 0.5))) / 0.0260000005);
(sf8c = (((0.800000012 * exp((-(s1495 * s1495)))) * smoothstep(-0.200000003, -0.949999988, cos(sf85))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sf82))));
}
else
{
if ((sf79.y < 0.800000012))
{
float s1496 = ((sf79.y - 0.5) / 0.0350000001);
(sf8c = (exp((-(s1496 * s1496))) * smoothstep(0.0, 0.0599999987, sf79.z)));
}
else
{
float s1497 = ((sf79.y - 1.44000006) / 0.0350000001);
(sf8c = (((0.550000012 * exp((-(s1497 * s1497)))) * smoothstep(0.0, 0.0500000007, sf79.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sf7a)) * smoothstep(1.39999998, 1.46000004, sf79.y))));
}
}
(sf75 = lerp(sf75, (sf75 * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sf8c * sf87), 0.0, 1.0) * 0.550000012)));
{
float sf8d = (smoothstep(0.170000002, 0.25, (sf7a - (max(0.0, (sf79.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sf79.y));
float sf8e = lerp(sf79.x, (sf7c * (sf7a - 0.100000001)), smoothstep(0.879999995, 0.720000029, sf79.y));
float sf8f = smoothstep(0.349999994, 0.649999976, (abs(sf79.z) / ((abs(sf79.z) + (abs(sf8e) * 0.75)) + 9.99999975e-05)));
float sf90 = dot(sf84, float3(0.711000025, 0.703000009, 0.0));
float sf91 = smoothstep(0.349999994, 0.649999976, (abs(sf90) / ((abs(sf90) + abs(sf84.z)) + 9.99999975e-05)));
float3 sf92 = {1.0, 1.0, 1.0};
if ((sf8d < 0.995000005))
{
(sf92 = lerp(f_grana(vec2_ctor(((sf79.z * 1.01999998) + 3.0), sf79.y)), f_grana(vec2_ctor(sf79.x, sf79.y)), sf8f));
}
if ((sf8d > 0.00499999989))
{
(sf92 = lerp(sf92, lerp(f_grana(vec2_ctor((sf90 + 1.70000005), sf82)), f_grana(vec2_ctor((sf84.z + 0.600000024), sf82)), sf91), sf8d));
}
{
float3 sf93 = cross(ddx(sf79), ddy(sf79));
float sf94 = (smoothstep(0.620000005, 0.860000014, (abs(sf93.y) / max(length(sf93), 9.99999972e-10))) * step(1.36000001, sf79.y));
if ((sf94 > 0.00999999978))
{
(sf92 = lerp(sf92, f_grana(vec2_ctor((sf79.x + 5.0), sf79.z)), sf94));
}
}
(sf75 *= lerp(float3(1.0, 1.0, 1.0), sf92, sf87));
}
float s13ac = {0};
if ((_uvCav > -5.0))
{
(s13ac = _uvCav);
}
else
{
(s13ac = 0.0);
}
float sf95 = (s13ac * sf87);
(sc9e = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sf95))));
(sf75 = lerp(sf75, (sf75 * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sf95) * 0.5)));
(sc9c = (0.560000002 + (0.0799999982 * sf89)));
bool s13ae = (!sf7d);
if (s13ae)
{
(s13ae = (sf79.y > 0.949999988));
}
bool s13ad = s13ae;
if (s13ad)
{
(s13ad = (sf79.z > 0.0));
}
bool sf96 = s13ad;
if (sf96)
{
float2 sf97 = vec2_ctor(sf79.x, (sf79.y - 1.06200004));
float sf98 = length((sf97 * float2(1.25, 0.800000012)));
float sf99 = (smoothstep(0.00850000046, 0.00200000009, length(((sf97 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sf98));
(sca1 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sf98)));
(sca1 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sf98 - 0.0104999999)))) * step(1.06200004, sf79.y)));
(sf75 *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sf99 * 0.800000012)));
(sc9e *= (1.0 - (0.449999988 * sf99)));
}
bool s13af = (sf96 && sf78);
if (s13af)
{
(s13af = (sf77.y < 0.5));
}
if (s13af)
{
float sf9a = length(vec2_ctor((sf7a - 0.0979999974), (sf79.y - 1.29299998)));
float sf9b = (sf9a + (0.00159999996 * (f_onde((sf79.xy * 900.0)) - 0.5)));
(sf75 = lerp(sf75, (sf75 * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sf9b) * 0.800000012)));
(sca1 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sf9a)));
}
if ((sf7b > 0.00999999978))
{
float2 sf9c = (sf86 * 1150.0);
float sf9d = (1.0 - smoothstep(0.349999994, 1.0, max(fwidth(sf9c.x), fwidth(sf9c.y))));
if ((sf9d > 0.00999999978))
{
float2 sf9e = floor(sf9c);
float2 sf9f = ((frac(sf9c) - 0.5) - ((vec2_ctor(f_caso(sf9e), f_caso((sf9e + 5.0))) - 0.5) * 0.600000024));
float sfa0 = (smoothstep(0.360000014, 0.0500000007, length(sf9f)) * (0.300000012 + (0.699999988 * f_caso((sf9e + 11.0)))));
(sca1 -= ((sfa0 * 4.99999987e-05) * sf9d));
(sf75 *= (1.0 - ((0.100000001 * sfa0) * sf9d)));
(sca1 += (((f_onde((sf86 * 1900.0)) - 0.5) * 5.99999985e-05) * sf9d));
}
{
float2 sfa1 = (sf86 * 62.0);
float2 sfa2 = floor(sfa1);
float2 sfa3 = ((frac(sfa1) - 0.5) - ((vec2_ctor(f_caso((sfa2 + 2.0)), f_caso((sfa2 + 8.0))) - 0.5) * 0.699999988));
float sfa4 = (step(0.930000007, f_caso((sfa2 + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sfa3) * (1.20000005 + f_caso((sfa2 + 4.0))))));
(sf75 = lerp(sf75, (sf75 * float3(0.419999987, 0.300000012, 0.25999999)), (((sfa4 * sf7b) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, (fwidth(sfa1.x) * 4.0))))));
float2 sfa5 = (sf86 * 210.0);
float2 sfa6 = floor(sfa5);
float2 sfa7 = ((frac(sfa5) - 0.5) - ((vec2_ctor(f_caso((sfa6 + 2.0)), f_caso((sfa6 + 8.0))) - 0.5) * 0.600000024));
float s13b0 = {0};
bool s13b1 = sf7d;
if ((!s13b1))
{
(s13b1 = (sf79.y > 1.29999995));
}
if (s13b1)
{
(s13b0 = 1.0);
}
else
{
(s13b0 = 0.200000003);
}
float sfa8 = (((step(0.800000012, f_caso((sfa6 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sfa7))) * smoothstep(0.5, 0.75, f_onde(((sf79.xy * 13.0) + 4.0)))) * s13b0);
(sf75 = lerp(sf75, (sf75 * float3(0.779999971, 0.600000024, 0.519999981)), ((sfa8 * sf7b) * 0.550000012)));
}
bool s13b2 = sf78;
if (s13b2)
{
(s13b2 = (sf77.z > 0.0199999996));
}
if (s13b2)
{
float sfa9 = {0.0};
float2 sfaa = sf86;
if (sf7d)
{
(sfa9 = ((smoothstep(0.239999995, 0.360000014, sf82) * (0.550000012 + (0.449999988 * cos((sf85 - 0.800000012))))) * 0.800000012));
(sfaa = vec2_ctor((sf86.x + (sf86.y * 0.349999994)), sf86.y));
}
else
{
if ((sf79.y < 0.800000012))
{
(sfa9 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sf79.y)));
(sfaa = vec2_ctor(((sf86.x + (0.00999999978 * f_onde((sf79.xy * 38.0)))) + ((sf86.y * 0.219999999) * sf7c)), ((-sf86.y) * 1.25)));
}
else
{
if ((sf79.z > 0.0))
{
float s1498 = ((sf79.y - 1.32500005) / 0.0500000007);
(sfa9 = (((exp((-(s1498 * s1498))) * smoothstep(0.135000005, 0.0299999993, sf7a)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sf7a)) * smoothstep(1.24000001, 1.14999998, sf79.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sf7a)) * smoothstep(1.05999994, 0.99000001, sf79.y))));
(sfaa = vec2_ctor(((sf86.x * 1.0) + ((sf7c * (sf79.y - 1.33000004)) * 0.5)), (-sf79.y)));
}
}
}
(sfa9 *= sf77.z);
float2 sfab = (sfaa * float2(560.0, 105.0));
float sfac = (1.0 - smoothstep(0.219999999, 0.649999976, fwidth(sfab.x)));
float sfad = max(f_peli(sfab, (sfa9 * 0.850000024)), f_peli(((sfab * 1.23000002) + 40.0), (sfa9 * 0.600000024)));
float3 sfae = (f_tinta(5.0).xyz * 0.550000012);
float s13b3 = {0};
if ((sf79.y < 0.800000012))
{
(s13b3 = 0.400000006);
}
else
{
(s13b3 = 0.519999981);
}
(sf75 = lerp(sf75, sfae, (((sfad * s13b3) * sfac) * sf7b)));
(sf75 = lerp(sf75, lerp(sfae, sf75, 0.550000012), ((sfa9 * 0.159999996) * smoothstep(1.39999998, 3.0, sf76))));
(sca1 += ((sfad * 9.99999975e-05) * sfac));
(sc9c += ((0.100000001 * sfad) * sfac));
}
}
if (sf7d)
{
(sf75 = lerp(sf88, sf75, sf87));
(sc9c = lerp(0.550000012, sc9c, sf87));
(sc9e = lerp(1.0, sc9e, sf87));
(sca1 *= sf87);
}
bool s13b5 = sf78;
if (s13b5)
{
(s13b5 = (sf77.y > 0.5));
}
bool s13b4 = s13b5;
if (s13b4)
{
(s13b4 = (!sf7d));
}
if (s13b4)
{
float sfaf = {1.0};
float sfb0 = smoothstep(-0.0299999993, 0.0299999993, sf79.z);
float2 sfb1 = vec2_ctor(sf7a, sf79.y);
if ((sf79.z > 0.0))
{
float sfb2 = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sf7a))) - sf79.y), (sf79.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sf7a))) - (0.419999987 * max(0.0, (sf7a - 0.109999999)))))), -1.0);
(sfaf = lerp(max((1.22599995 - sf79.y), (sf79.y - 1.26199996)), sfb2, ((sfb0 * 2.0) - 1.0)));
}
else
{
(sfaf = max((1.22599995 - sf79.y), (sf79.y - 1.26199996)));
}
bool s13b6 = (sf79.y > 1.25999999);
if (s13b6)
{
(s13b6 = (_uvCav < -5.0));
}
if (s13b6)
{
float2 s13b7 = {0, 0};
if ((sf79.z > 0.0))
{
(s13b7 = float2(0.0979999974, 1.32500005));
}
else
{
(s13b7 = float2(0.100000001, 1.26199996));
}
(sfaf = min(sfaf, (f_segmento(sfb1, s13b7, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sfb0 = smoothstep(-0.075000003, 0.075000003, sf79.z));
float sfb3 = max(((sf79.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sf7a))), ((lerp(0.791000009, 0.799000025, sfb0) + (lerp(0.620000005, 0.720000029, sfb0) * max(0.0, (sf7a - 0.0299999993)))) - sf79.y));
(sfaf = min(sfaf, sfb3));
if ((_uvCav > -5.0))
{
(sf75 *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sfaf))));
(sfaf += 0.00700000022);
}
float sfb4 = max(fwidth(sfaf), 0.000250000012);
float sfb5 = smoothstep(sfb4, (-sfb4), sfaf);
float4 sfb6 = f_grezza(50.0);
float3 sfb7 = f_lin_float4(sfb6);
float3 sfb8 = f_lin_float4(f_grezza(51.0));
float3 sfb9 = lerp(sfb7, sfb8, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sf79.x + sf79.y) * 138.0)) * 0.5)) * step(0.5, sfb6.w)));
float sfba = (1.0 - smoothstep(0.300000012, 1.20000005, (fwidth(sf86.x) * 1000.0)));
float sfbb = ((sin((sf86.x * 5200.0)) * 0.5) + 0.5);
(sfb9 *= (0.899999976 + ((0.100000001 * sfbb) * sfba)));
float sfbc = smoothstep(-0.00499999989, -0.00419999985, sfaf);
float sfbd = (smoothstep(0.000600000028, 0.000199999995, abs((sfaf + 0.0046000001))) * step(0.300000012, frac(((sf86.x + sf86.y) * 330.0))));
(sfb9 = lerp(sfb9, (sfb7 * 0.860000014), sfbc));
(sfb9 *= (1.0 - ((0.300000012 * sfbd) * sfba)));
(sf75 *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sfaf)) * (1.0 - sfb5))));
(sf75 = lerp(sf75, sfb9, sfb5));
(sc9c = lerp(sc9c, 0.550000012, sfb5));
(sca1 = lerp(sca1, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sfaf)) + (0.00039999999 * sfbc)) - ((0.000300000014 * sfbd) * sfba)) + ((5.99999985e-05 * sfbb) * sfba)), sfb5));
}
bool s13b8 = sf78;
if (s13b8)
{
(s13b8 = (sf77.x > 0.0199999996));
}
if (s13b8)
{
(sc9c -= ((0.129999995 * sf77.x) * smoothstep(0.349999994, 0.75, f_onde(((sf79.xy * 34.0) + (sf79.z * 23.0))))));
float2 sfbe = (sf86 * float2(170.0, 140.0));
float2 sfbf = floor(sfbe);
float2 sfc0 = ((frac(sfbe) - 0.5) - ((vec2_ctor(f_caso((sfbf + 6.0)), f_caso((sfbf + 9.0))) - 0.5) * 0.5));
float sfc1 = step(0.930000007, f_caso((sfbf + 13.0)));
float sfc2 = length((sfc0 * float2(1.14999998, 0.850000024)));
float sfc3 = (0.100000001 + (0.200000003 * f_caso((sfbf + 27.0))));
float sfc4 = (((sfc1 * smoothstep(sfc3, (sfc3 * 0.600000024), sfc2)) * sf7b) * (1.0 - smoothstep(0.200000003, 0.699999988, fwidth(sfbe.x))));
(sc9c = lerp(sc9c, 0.140000001, sfc4));
}
}
void f_elastico(inout float3 sfc6)
{
float sfc7 = _uvRest.y;
float sfc8 = atan_emu(_uvRest.x, _uvRest.z);
float sfc9 = max(fwidth(sfc7), (fwidth(sfc8) * 0.150000006));
float sfca = (1.0 - smoothstep(0.000600000028, 0.00219999999, sfc9));
float sfcb = smoothstep(0.952000022, 0.953499973, sfc7);
float sfcc = ((sin(((sfc8 * 95.0) + (1.5 * sin((sfc8 * 23.0))))) * 0.5) + 0.5);
(sfc6 *= (1.0 - (((0.159999996 * sfcb) * sfcc) * sfca)));
(sca1 += (((sfcb * sfcc) * 0.000899999985) * sfca));
float sfcd = max(smoothstep(0.000699999975, 0.000300000014, abs((sfc7 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((sfc7 - 0.967999995))));
(sfcd = (max(sfcd, smoothstep(0.000699999975, 0.000300000014, abs((sfc7 - 0.633000016)))) * step(0.349999994, frac((sfc8 * 62.0)))));
(sfc6 = lerp(sfc6, ((sfc6 * 1.70000005) + 0.0599999987), ((sfcd * sfca) * 0.600000024)));
(sca1 -= ((sfcd * 0.000199999995) * sfca));
(sfc6 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((sfc7 - 0.951499999)))) * sfca)));
if ((_uvRest.z > 0.0))
{
float sfce = _uvRest.x;
float sfcf = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((sfce * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((sfce * 260.0)))))));
(sfcf = min(sfcf, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(sfcf = min(sfcf, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float sfd0 = max(fwidth(sfcf), 0.000199999995);
float sfd1 = smoothstep((0.00209999993 + sfd0), (0.00209999993 - sfd0), sfcf);
(sfc6 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, sfcf)) * (1.0 - sfd1))));
(sfc6 = lerp(sfc6, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((sfc7 + sfce) * 2600.0))) * sfca))), sfd1));
(sca1 = lerp(sca1, (0.00109999999 * sqrt(max(0.0, (1.0 - ((sfcf * sfcf) / 4.80000017e-06))))), sfd1));
}
}
float f_dirndl(inout float3 sfd3, in float3 sfd4, in float3 sfd5, in float sfd6)
{
float3 sfd7 = _uvRest;
float sfd8 = abs(sfd7.x);
float sfd9 = (abs(atan_emu(sfd7.x, (sfd7.z + 0.00499999989))) / 1.57079995);
float sfda = step(0.0, sfd7.z);
float sfdb = sfd7.y;
float sfdc = {0.0};
if ((sfd7.z < 0.0))
{
(sfd9 = (2.0 - sfd9));
}
float sfdd = max(fwidth(sfdb), max(fwidth(sfd8), 0.000199999995));
float sfde = (1.0 - smoothstep(0.00039999999, 0.00159999996, sfdd));
float s1499 = (sfd9 / 0.340000004);
float sfdf = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s1499 * s1499))))));
float sfe0 = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, sfdb)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, sfdb)));
float s13b9 = {0};
if ((sfdb > 1.01999998))
{
(s13b9 = max((sfdb - sfdf), (sfd8 - sfe0)));
}
else
{
(s13b9 = -1.0);
}
float sfe1 = s13b9;
float sfe2 = smoothstep((-sfdd), sfdd, sfe1);
(sfd3 = lerp(sfd3, sfd5, sfe2));
float sfe3 = smoothstep((0.00340000005 + sfdd), (0.00340000005 - sfdd), abs((sfe1 + 0.00340000005)));
(sfd3 = lerp(sfd3, (sfd4 * 0.920000017), sfe3));
(sfdc += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((sfe1 + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, sfe1)) * sfe2)));
(sfd3 *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, sfe1)) * sfe2) * (1.0 - sfe3))));
float sfe4 = (smoothstep(0.00449999981, 0.0, abs((sfe1 - 0.0120000001))) * sfe2);
(sfdc += ((((sfe4 * 0.00079999998) * (0.5 + (0.5 * sin((sfd7.x * 900.0))))) * sfde) * step(sfd8, (sfe0 - 0.0120000001))));
float sfe5 = (((1.0 - sfe2) * (1.0 - sfe3)) * step(1.03600001, sfdb));
if ((sfe5 > 0.0))
{
float sfe6 = (sfd8 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, sfdb))));
(sfdc -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(sfe6))) * sfe5));
(sfd3 *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(sfe6))) * sfe5) * (0.400000006 + (0.600000024 * sfde)))));
bool s13ba = (sfda > 0.5);
if (s13ba)
{
(s13ba = (sfd8 < 0.0500000007));
}
if (s13ba)
{
float sfe7 = smoothstep((0.0205000006 + sfdd), (0.0205000006 - sfdd), sfd8);
(sfd3 = lerp(sfd3, (sfd3 * 0.620000005), (sfe7 * sfe5)));
float sfe8 = smoothstep((0.00240000011 + sfdd), (0.00240000011 - sfdd), abs((sfd8 - 0.0225000009)));
(sfd3 = lerp(sfd3, (sfd4 * 0.920000017), (sfe8 * sfe5)));
(sfdc += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((sfd8 - 0.0225000009)))) * sfe5));
float sfe9 = ((sfdb - 1.05200005) / 0.0344999991);
float sfeb = frac(sfe9);
float sfec = (step(0.0, sfe9) * step(sfe9, 6.0));
if ((sfec > 0.5))
{
float sfed = abs((sfd7.x - lerp(-0.0270000007, 0.0270000007, sfeb)));
float sfee = abs((sfd7.x - lerp(0.0270000007, -0.0270000007, sfeb)));
float sfef = (min(sfed, sfee) * 0.819999993);
float sff0 = (smoothstep((0.00170000002 + sfdd), (0.00170000002 - sfdd), sfef) * step(sfd8, 0.0270000007));
float s13bb = {0};
if ((sfed < sfee))
{
(s13bb = sfd7.x);
}
else
{
(s13bb = (-sfd7.x));
}
float sff1 = (0.800000012 + ((0.280000001 * sin(((sfd7.y + s13bb) * 3400.0))) * sfde));
(sfd3 *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, sfef)) * (1.0 - sff0)) * step(sfd8, 0.0280000009))));
(sfd3 = lerp(sfd3, (((sfd4 * 1.25) * sff1) + 0.0199999996), sff0));
(sfdc += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((sfef * sfef) / 2.90000003e-06))))) * sff0));
}
float sff2 = length(vec2_ctor((sfd8 - 0.0274999999), ((sfeb - step(0.5, sfeb)) * 0.0344999991)));
float sff3 = (step(-0.300000012, sfe9) * step(sfe9, 6.30000019));
float sff4 = (smoothstep((0.00359999994 + sfdd), (0.00359999994 - sfdd), sff2) * sff3);
(sfd3 = lerp(sfd3, float3(0.620000005, 0.579999983, 0.5), sff4));
(sfd3 = lerp(sfd3, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + sfdd), (0.00150000001 - sfdd), sff2) * sff3)));
(sfdc += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((sff2 - 0.00260000001)))) * sff3));
(sc9c = lerp(sc9c, 0.349999994, sff4));
}
}
float sff5 = (sfd9 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - sfdb) / 0.504999995), 0.0, 1.0)));
float sff6 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - sfdb) / 0.529999971), 0.0, 1.0), 0.720000029)));
float sff7 = max(((sff5 * 1.57079995) * sff6), (0.527999997 - sfdb));
float sff8 = max(fwidth(sff7), 0.000300000014);
bool s13bc = (sfda > 0.5);
if (s13bc)
{
(s13bc = (sfdb < 1.00999999));
}
if (s13bc)
{
float3 sff9 = sfd3;
float sffa = (1.0 - smoothstep((-sff8), sff8, sff7));
(sfd3 = lerp((sfd3 * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, sff7))))), sfd4, sffa));
(sfdc += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, sff7))));
float sffb = (1.0 - smoothstep(0.000500000024, 0.00179999997, sff8));
(sfd3 *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((sff7 + 0.0109999999))))) * sffb)));
(sfd3 = lerp(sfd3, min(float3(1.0, 1.0, 1.0), ((sfd3 * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((sff7 + 0.0092000002)))) * step(0.400000006, frac(((sfd7.x + sfdb) * 210.0)))) * sffb) * 0.699999988)));
float sffc = ((sffa * (1.0 - smoothstep(0.00100000005, (0.00499999989 + sff8), abs((sff7 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, sff8)));
(sfd3 *= (1.0 + (0.140000001 * sffc)));
(sfdc += (0.000549999997 * sffc));
bool s13bd = (sfdb > 0.540000021);
if (s13bd)
{
(s13bd = (sfdb < 0.620000005));
}
if (s13bd)
{
float sffd = abs((sfdb - 0.578000009));
float sffe = (1.0 - smoothstep(0.00120000006, 0.00449999981, sfdd));
float sfff = (1.0 - smoothstep(0.00449999981, 0.0109999999, sfdd));
float s1000 = ((sffa * smoothstep(0.0130000003, 0.0240000002, (-sff7))) * sfff);
float s1001 = (s1000 * (1.0 - smoothstep((0.0130000003 - sfdd), (0.0130000003 + sfdd), sffd)));
float s1002 = (1.0 - smoothstep(0.000449999992, (0.00115000003 + sfdd), abs((sffd - 0.0109999999))));
float s1003 = (abs((frac(((sfd7.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float s1004 = ((s1003 * 0.639999986) + sffd);
float s1005 = (1.0 - smoothstep(0.000479999988, (0.00135000004 + sfdd), abs((s1004 - 0.00760000013))));
float s1006 = (1.0 - smoothstep(0.00100000005, (0.00200000009 + sfdd), s1004));
float s1007 = ((s1001 * sffe) * max(s1002, max(s1005, s1006)));
(sfd3 *= (1.0 - (0.180000007 * s1001)));
(sfd3 = lerp(sfd3, sfd5, (0.639999986 * s1007)));
float s1008 = (s1001 * (1.0 - sffe));
float s1009 = (s1008 * (1.0 - smoothstep((0.00499999989 - sfdd), (0.00499999989 + sfdd), sffd)));
(sfd3 = lerp(sfd3, sff9, (0.340000004 * s1008)));
(sfd3 = lerp(sfd3, sfd5, (0.400000006 * s1009)));
(sfdc += ((0.000319999992 * s1001) + (0.000479999988 * s1007)));
}
float s100a = (smoothstep(0.944999993, 1.0, sfdb) * sffa);
(sfdc += ((s100a * 0.00159999996) * sin(((sfd7.x * 420.0) + (2.0 * sin((sfd7.x * 90.0)))))));
(sfd3 *= (1.0 - (((0.119999997 * s100a) * (0.5 + (0.5 * sin(((sfd7.x * 420.0) + (2.0 * sin((sfd7.x * 90.0)))))))) * sfde)));
}
float s100b = (abs((sfdb - 1.01800001)) - 0.0185000002);
float s13be = {0};
if ((sfd8 < 0.200000003))
{
(s13be = smoothstep(sfdd, (-sfdd), s100b));
}
else
{
(s13be = 0.0);
}
float s100c = s13be;
(sfd3 *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, s100b)) * step(0.0, s100b)) * step(sfd8, 0.200000003))));
(sfd3 = lerp(sfd3, (sfd4 * 0.899999976), s100c));
(sfdc += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, s100b)) * step(sfd8, 0.200000003)));
(sfd3 = lerp(sfd3, min(float3(1.0, 1.0, 1.0), ((sfd4 * 1.35000002) + 0.0299999993)), ((((s100c * smoothstep(0.000899999985, 0.00039999999, abs((s100b + 0.00350000011)))) * step(0.400000006, frac((atan_emu(sfd7.x, sfd7.z) * 32.0)))) * sfde) * 0.699999988)));
return (sfdc * sfd6);
}
float f_cappuccio(inout float3 s100e, in float s100f, in bool s1010, in float s1011)
{
float s1012 = ((_uvUvp.x - 0.200000003) / 0.519999981);
float s1013 = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float s1014 = (s1012 * 660.0);
float s1015 = (s1013 * 275.0);
float s1016 = {0.0};
float s1017 = (abs((abs((s1012 - 0.5)) - lerp(0.155000001, 0.100000001, s1013))) * 660.0);
float s1018 = step(0.419999987, frac((s1015 * 0.300000012)));
float s1019 = step(0.419999987, frac((s1014 * 0.300000012)));
float s13bf = {0};
if (s1010)
{
(s13bf = 0.25);
}
else
{
(s13bf = 1.0);
}
float s101a = s13bf;
float s101b = max(fwidth(s1014), fwidth(s1015));
float s101c = (s1011 * (1.0 - smoothstep(0.5, 1.60000002, s101b)));
float s101d = exp((((-s1017) * s1017) / 1.60000002));
float s149a = ((s1017 - 3.20000005) / 2.4000001);
float s101e = exp((-(s149a * s149a)));
float s101f = (smoothstep(0.75, 0.300000012, abs((s1017 - 4.19999981))) * s1018);
(s1016 += (((-0.00109999999 * s101d) + (0.000500000024 * s101e)) + (((0.000349999988 * s101f) * s101c) * s101a)));
(s100e *= (1.0 - ((0.379999995 * s101d) * s1011)));
(s100e = lerp(s100e, ((s100e * 1.5) + 0.0199999996), ((s101f * s101c) * 0.75)));
float s1020 = (s1015 - 21.0);
float s1021 = exp((((-s1020) * s1020) / 1.5));
float s1022 = (smoothstep(0.75, 0.300000012, abs((s1020 - 3.0))) * s1019);
float s149b = ((s1015 - 9.0) / 5.0);
float s1023 = exp((-(s149b * s149b)));
(s1016 += (((-0.000899999985 * s1021) + ((0.000899999985 * s1023) * (0.850000024 + (0.150000006 * sin(((s1014 * 0.550000012) + (3.0 * f_onde(vec2_ctor((s1014 * 0.0399999991), 3.0))))))))) + (((0.000349999988 * s1022) * s101c) * s101a)));
(s100e *= (1.0 - ((0.340000004 * s1021) * s1011)));
(s100e = lerp(s100e, ((s100e * 1.5) + 0.0199999996), ((s1022 * s101c) * 0.75)));
float s1024 = (f_onde(vec2_ctor((s1015 * 0.0850000009), ((s1017 * 0.0199999996) + 7.0))) - 0.5);
float s1025 = (f_onde(vec2_ctor((s1014 * 0.0949999988), (s1015 * 0.0199999996))) - 0.5);
(s1016 += (lerp(0.449999988, 1.0, step(0.899999976, s101a)) * (((0.00159999996 * s1024) * exp(((-s1017) / 11.0))) + ((0.00139999995 * s1025) * exp(((-abs(s1020)) / 9.0))))));
float s1026 = min(s1014, (660.0 - s1014));
bool s13c1 = (s100f < 0.5);
if (s13c1)
{
(s13c1 = (s1026 < 74.0));
}
bool s13c0 = s13c1;
if (s13c0)
{
(s13c0 = (s1015 < 30.0));
}
if (s13c0)
{
float s1027 = ((9.0 + ((62.0 - s1026) * 0.150000006)) + (1.10000002 * sin((s1026 * 0.189999998))));
float s1028 = abs((s1015 - s1027));
float s1029 = (step(16.0, s1026) * step(s1026, 62.0));
float s102a = (smoothstep(2.0999999, 1.29999995, s1028) * s1029);
float2 s102b = (abs(vec2_ctor((s1026 - 33.0), (s1015 - 13.0))) - float2(4.5999999, 2.20000005));
float s102c = (length(max(s102b, 0.0)) - 1.60000002);
float s102d = smoothstep(0.5, -0.5, s102c);
float s102e = length(vec2_ctor((s1026 - 64.0), (s1015 - 9.0)));
float s102f = smoothstep(0.899999976, 0.300000012, abs((s102e - 3.0999999)));
float s1030 = smoothstep(3.20000005, 2.20000005, length(vec2_ctor((s1026 - 17.0), (s1015 - 16.0))));
float s1031 = (exp(((-max(0.0, (min((s1028 - 2.0), (s102c + 0.5)) + 1.0))) / 1.79999995)) * s1029);
(s100e *= (1.0 - ((0.300000012 * s1031) * s1011)));
(s102a = max(s102a, s1030));
(s1016 += ((((0.00159999996 * sqrt(max(0.0, (1.0 - ((s1028 * s1028) / 4.4000001))))) * s102a) + (0.00300000003 * s102d)) + (0.000699999975 * s102f)));
(s100e = lerp(s100e, (float3(0.0500000007, 0.0520000011, 0.0560000017) * (0.800000012 + ((0.400000006 * step(0.5, frac(((s1026 * 0.5) + (s1015 * 0.349999994))))) * s101c))), s102a));
(s100e = lerp(s100e, float3(0.0160000008, 0.0160000008, 0.0160000008), s102d));
(s100e = lerp(s100e, float3(0.300000012, 0.310000002, 0.319999993), s102f));
(s100e = lerp(s100e, float3(0.00400000019, 0.00400000019, 0.00400000019), (smoothstep(2.5999999, 2.0, s102e) * (1.0 - s102a))));
}
if ((s100f > 0.5))
{
(s100e = ((lerp(vec3_ctor(dot(s100e, float3(0.300000012, 0.5, 0.200000003))), s100e, 0.620000005) * 0.800000012) + 0.00600000005));
float2 s1032 = (vec2_ctor(s1014, s1015) * 0.550000012);
(s100e *= (1.0 - (((0.100000001 * s101c) * sin((s1032.x * 6.28299999))) * sin((s1032.y * 6.28299999)))));
float2 s1033 = (abs(vec2_ctor((s1014 - 330.0), (s1015 - 236.0))) - float2(15.0, 8.0));
float s1034 = smoothstep(0.600000024, -0.600000024, max(s1033.x, s1033.y));
(s100e = lerp(s100e, float3(0.0350000001, 0.0350000001, 0.0350000001), s1034));
(s100e = lerp(s100e, float3(0.550000012, 0.550000012, 0.550000012), ((((s1034 * s101c) * step(0.5, f_onde(vec2_ctor((s1014 * 0.899999976), (floor((s1015 * 0.280000001)) * 9.0))))) * step(abs((s1015 - 236.0)), 4.5)) * step(abs((s1014 - 330.0)), 11.0))));
}
return (s1016 * s1011);
}
float3 f_testaModello_float4(in float3 s103a, inout float4 s103b)
{
float s103c = step(0.899999976, s103b.y);
float s103d = step(0.449999988, s103b.w);
float s103e = step(0.100000001, (s103b.w - (0.5 * s103d)));
float s13c2 = {0};
if ((s103c > 0.5))
{
(s13c2 = 1.24000001);
}
else
{
(s13c2 = (1.0 + (0.25 * s103b.y)));
}
float s103f = s13c2;
(s103b.y = s103c);
(s103b.w = s103d);
(s103a.z -= (0.0299999993 * s103e));
(s103a.y = (1.54999995 + (((s103a.y + (0.0500000007 * s103c)) - 1.54999995) / s103f)));
(s103a.xz /= s103f);
(s103a.y = (1.65999997 + ((s103a.y - 1.65999997) / (1.0 - (0.0350000001 * s103b.x)))));
(s103a.x /= (1.0 - (0.0450000018 * s103b.x)));
return s103a;
}
float f_attaccatura(in float s1041, in float s1042)
{
if ((s1041 < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((s1041 * 0.100000001)))) + ((s1042 * 0.0299999993) * smoothstep(10.0, 34.0, s1041))) - ((0.0240000002 * smoothstep(32.0, 50.0, s1041)) * (1.0 - (s1042 * 0.5))));
}
if ((s1041 < 65.0))
{
return lerp((1.72809994 + (s1042 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, s1041));
}
if ((s1041 < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, s1041));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, s1041));
}
float3 f_getAmbientLightIrradiance(const float3 s1046)
{
float3 s1047 = s1046;
return s1047;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s1054, inout _sIncidentLight_0 s1055)
{
(s1055._ucolor = s1054._ucolor);
(s1055._udirection = s1054._udirection);
(s1055._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s1059, const float3 s105a)
{
float s105b = dot(s105a, s1059._udirection);
float s105c = ((0.5 * s105b) + 0.5);
float3 s105d = lerp(s1059._ugroundColor, s1059._uskyColor, s105c);
return s105d;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s105f, const float3 s1060, const float s1061)
{
float s1062 = f_pow2(s1061);
float s1063 = ((2.0 * s1062) / (1.0 + s1062));
float s1064 = dot(s1060, s105f._udirection);
float s1065 = (0.5 * length(vec2_ctor(ddx(s1064), ddy(s1064))));
float s1066 = (f_pow2(s1063) * (1.0 - f_pow2(s1064)));
float s1067 = sqrt((f_pow2((s1064 + s1065)) + s1066));
float s1068 = sqrt((f_pow2((s1064 - s1065)) + s1066));
float s1069 = clamp(((s1064 / max((s1067 + s1068), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s105f._ugroundColor, s105f._uskyColor, s1069) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s106b, const float3 s106c, const float s106d)
{
float3 s106e = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s106f = normalize(lerp(s106b, s106c, f_pow4(s106d)));
(s106e += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s106f, s106d));
return s106e;
}
float f_V_GGX_SmithCorrelated(const float s107f, const float s1080, const float s1081)
{
float s1082 = f_pow2(s107f);
float s1083 = (s1080 * sqrt((s1082 + ((1.0 - s1082) * f_pow2(s1081)))));
float s1084 = (s1081 * sqrt((s1082 + ((1.0 - s1082) * f_pow2(s1080)))));
return (0.5 / max((s1083 + s1084), 9.99999997e-07));
}
float f_D_GGX(const float s1086, const float s1087)
{
float s1088 = f_pow2(s1086);
float s1089 = ((f_pow2(s1087) * (s1088 - 1.0)) + 1.0);
return ((0.318309873 * s1088) / f_pow2(s1089));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s108b, const float3 s108c, const float3 s108d, const _sPhysicalMaterial_0 s108e)
{
float3 s108f = s108e._uspecularColorBlended;
float s1090 = s108e._uspecularF90;
float s1091 = max(s108e._uroughness, 0.0450000018);
float s1092 = f_pow2(s1091);
float3 s1093 = normalize((s108b + s108c));
float s1094 = clamp(dot(s108d, s108b), 0.0, 1.0);
float s1095 = clamp(dot(s108d, s108c), 0.0, 1.0);
float s1096 = clamp(dot(s108d, s1093), 0.0, 1.0);
float s1097 = clamp(dot(s108c, s1093), 0.0, 1.0);
float3 s1098 = f_F_Schlick(s108f, s1090, s1097);
float s1099 = f_V_GGX_SmithCorrelated(s1092, s1094, s1095);
float s109a = f_D_GGX(s1092, s1096);
return (s1098 * (s1099 * s109a));
}
void f_computeMultiscattering(const float2 s10d2, const float3 s10d3, const float s10d4, inout float3 s10d5, inout float3 s10d6)
{
float3 s10d7 = s10d3;
float3 s10d8 = ((s10d7 * s10d2.x) + (s10d4 * s10d2.y));
float s10d9 = (s10d2.x + s10d2.y);
float s10da = (1.0 - s10d9);
float3 s10db = (s10d7 + ((1.0 - s10d7) * 0.0476190001));
float3 s10dc = ((s10d8 * s10db) / (1.0 - (s10da * s10db)));
(s10d5 += s10d8);
(s10d6 += (s10dc * s10da));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s10de, const float3 s10df, const float3 s10e0, const float3 s10e1, const float3 s10e2, const _sPhysicalMaterial_0 s10e3, inout _sReflectedLight_0 s10e4)
{
float s10e5 = clamp(dot(s10e0, s10de._udirection), 0.0, 1.0);
float3 s10e6 = (s10e5 * s10de._ucolor);
float3 s10e7 = f_BRDF_GGX__sPhysicalMaterial_0(s10de._udirection, s10e1, s10e0, s10e3);
(s10e4._udirectSpecular += ((s10e6 * s10e7) * s10e3._umultiScatteringCompensation));
float3 s10e8 = normalize((s10de._udirection + s10e1));
float s10e9 = clamp(dot(s10e1, s10e8), 0.0, 1.0);
float3 s10ea = f_F_Schlick(s10e3._uspecularColor, s10e3._uspecularF90, s10e9);
float3 s10eb = f_BRDF_Lambert(s10e3._udiffuseContribution);
(s10e4._udirectDiffuse += ((s10e6 * s10eb) * (1.0 - s10ea)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s10ed, const float3 s10ee, const float3 s10ef, const float3 s10f0, const float3 s10f1, const _sPhysicalMaterial_0 s10f2, inout _sReflectedLight_0 s10f3)
{
float3 s10f4 = {0.0, 0.0, 0.0};
float3 s10f5 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s10f2._udfg, s10f2._uspecularColor, s10f2._uspecularF90, s10f4, s10f5);
float3 s10f6 = ((s10ed * f_BRDF_Lambert(s10f2._udiffuseContribution)) * ((1.0 - s10f4) - s10f5));
(s10f3._uindirectDiffuse += s10f6);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s10f8, const float3 s10f9, const float3 s10fa, const float3 s10fb, const float3 s10fc, const float3 s10fd, const _sPhysicalMaterial_0 s10fe, inout _sReflectedLight_0 s10ff)
{
float3 s1100 = {0.0, 0.0, 0.0};
float3 s1101 = {0.0, 0.0, 0.0};
float3 s1102 = {0.0, 0.0, 0.0};
float3 s1103 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s10fe._udfg, s10fe._uspecularColor, s10fe._uspecularF90, s1100, s1101);
f_computeMultiscattering(s10fe._udfg, s10fe._udiffuseColor, s10fe._uspecularF90, s1102, s1103);
float3 s1104 = lerp(s1100, s1102, s10fe._umetalness);
float3 s1105 = lerp(s1101, s1103, s10fe._umetalness);
float3 s1106 = (s10f8 * (s1104 + s1105));
(s10ff._uindirectSpecular += s1106);
}
float f_getShadow_float4(const uint s1116, in float2 s1117, in float s1118, in float s1119, in float s111a, in float4 s111b)
{
float s111c = {1.0};
(s111b.xyz /= s111b.w);
(s111b.z += s1119);
bool s13c5 = (s111b.x >= 0.0);
if (s13c5)
{
(s13c5 = (s111b.x <= 1.0));
}
bool s13c4 = s13c5;
if (s13c4)
{
(s13c4 = (s111b.y >= 0.0));
}
bool s13c3 = s13c4;
if (s13c3)
{
(s13c3 = (s111b.y <= 1.0));
}
bool s111d = s13c3;
bool s13c6 = s111d;
if (s13c6)
{
(s13c6 = (s111b.z <= 1.0));
}
bool s111e = s13c6;
if (s111e)
{
float s111f = gl_texture2DLod(s1116, s111b.xy, 0.0).x;
(s111c = step(s111b.z, s111f));
}
return lerp(1.0, s111c, s1118);
}
float3x3 f_getTangentFrame(in float3 s1121, in float3 s1122, in float2 s1123)
{
float3 s1124 = ddx(s1121);
float3 s1125 = ddy(s1121);
float2 s1126 = ddx(s1123);
float2 s1127 = ddy(s1123);
float3 s1128 = s1122;
float3 s1129 = cross(s1125, s1128);
float3 s112a = cross(s1128, s1124);
float3 s112b = ((s1129 * s1126.x) + (s112a * s1127.x));
float3 s112c = ((s1129 * s1126.y) + (s112a * s1127.y));
float s112d = max(dot(s112b, s112b), dot(s112c, s112c));
float s13c7 = {0};
if ((s112d == 0.0))
{
(s13c7 = 0.0);
}
else
{
(s13c7 = rsqrt(s112d));
}
float s112e = s13c7;
return mat3_ctor((s112b * s112e), (s112c * s112e), s1128);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s1131 = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s1132 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s1133 = _uemissive;
{
float s1134 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s13c8 = {0};
if ((_uvDis >= 0.0))
{
(s13c8 = (s1134 > _uvDis));
}
else
{
(s13c8 = (s1134 < (-_uvDis)));
}
if (s13c8)
{
discard;
}
if ((s1134 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s1135 = int_ctor((_uvChi.z + 0.5));
int s1136 = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s1135, s1136);
bool s1137 = (s1136 == 18);
bool s1138 = {false};
if (s1137)
{
(s1136 = 5);
}
float3 s1139 = {0.5, 0.5, 0.5};
(sc9d = 0.0);
(sc9c = 0.75);
(sc9e = 1.0);
(sc9f = 0.0);
(sca1 = 0.0);
(sca0 = float3(0.5, 0.5, 1.0));
float s113a = length(_uvViewPosition);
float s113b = (1.0 - smoothstep(5.0, 11.0, s113a));
float2 s113c = (_uvUvp * 1280.0);
if ((s1135 < 12))
{
(sca0 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s1135))).xyz);
}
float s13c9 = {0};
if ((s1135 == 11))
{
(s13c9 = 1.0);
}
else
{
(s13c9 = sca0.z);
}
(sc9e = s13c9);
if ((s1135 < 8))
{
float s113d = max(smoothstep(0.340000004, 0.159999996, sc9e), smoothstep(0.720000029, 0.920000017, length(((sca0.xy * 2.0) - 1.0))));
(sc9e = lerp(sc9e, 0.720000029, s113d));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), s113d));
bool s13ca = (_uvChi.x > 44.5);
if (s13ca)
{
(s13ca = (_uvChi.x < 49.5));
}
if (s13ca)
{
(sc9e = 0.920000017);
(sca0 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s1135 == 1))
{
(sc9e = max(sc9e, 0.75));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s13cb = (s1136 != 2);
if (s13cb)
{
(s13cb = (_uvCav > -5.0));
}
if (s13cb)
{
(sc9e = lerp(sc9e, 1.0, 0.5));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s1136 == 15))
{
(sc9e = lerp(sc9e, 1.0, 0.850000024));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s13cd = (s1135 == 3);
if (s13cd)
{
(s13cd = (f_grezza(54.0).w > 0.5));
}
bool s13cc = s13cd;
if (s13cc)
{
(s13cc = (_uvRest.y > 0.600000024));
}
bool s113e = s13cc;
if (s113e)
{
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = 1.0);
}
(sc9b = 0.0);
bool s13ce = (_uvChi.x > 44.5);
if (s13ce)
{
(s13ce = (_uvChi.x < 46.5));
}
bool s113f = s13ce;
bool s13cf = (_uvCav > -5.0);
if (s13cf)
{
(s13cf = (!s113f));
}
bool s1140 = s13cf;
bool s13d5 = ((!gl_FrontFacing) && s1140);
if (s13d5)
{
(s13d5 = (_uvCav < 1.04999995));
}
bool s13d4 = s13d5;
if (s13d4)
{
(s13d4 = (s1135 < 3));
}
bool s13d3 = s13d4;
if (s13d3)
{
(s13d3 = (abs(_uvRest.x) > 0.129999995));
}
bool s13d2 = s13d3;
if (s13d2)
{
(s13d2 = (abs(_uvRest.x) < 0.519999981));
}
bool s13d1 = s13d2;
if (s13d1)
{
(s13d1 = (_uvRest.y < 1.45000005));
}
bool s13d0 = s13d1;
if (s13d0)
{
(s13d0 = (_uvRest.y > 0.970000029));
}
if (s13d0)
{
discard;
}
if ((s1135 == 13))
{
float s1141 = floor((_uvUvp.x * 8.0));
float s1142 = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s1143 = (_uvUvp.y * 2000.0);
float s1144 = abs((s1142 - 0.5));
float4 s1145 = f_tinta(0.0);
float4 s1146 = f_tinta(1.0);
float4 s1147 = f_tinta(2.0);
float3 s1148 = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s1145.xyz, s1146.xyz, f_tinta(3.0).xyz);
float s1149 = max(fwidth(s1143), 0.00100000005);
(sc9b = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s114a = f_grezza(29.0);
int s114b = (int_ctor(((s114a.w * 255.0) + 0.5)) - 1);
float s114c = {0};
if ((s114b < 7))
{
(s1145.xyz = f_taglioCalzone_int(s1145.xyz, f_lin_float4(s114a), s114b, 0.000600000028, s114c));
}
}
if ((s1141 < 0.5))
{
float s114d = smoothstep(0.135000005, 0.125, s1144);
float s114e = (smoothstep(0.170000002, 0.155000001, s1144) * (1.0 - s114d));
float s114f = ((smoothstep(0.0299999993, 0.0199999996, abs((s1144 - 0.330000013))) * step(0.379999995, frac((s1143 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1149)));
float s1150 = frac(((s1143 / 2.5999999) + (step(0.5, s1142) * 0.5)));
float s1151 = (smoothstep(0.119999997, 0.239999995, s1150) * smoothstep(0.879999995, 0.75999999, s1150));
float s1152 = (1.0 - smoothstep(0.699999988, 1.60000002, s1149));
(s1139 = (s1148 * 0.959999979));
(s1139 = lerp(s1139, (s1147.xyz * 0.550000012), s114e));
(s1139 = lerp(s1139, lerp((s1147.xyz * 0.620000005), (s1147.xyz * lerp(0.280000001, 1.14999998, s1151)), s1152), s114d));
(s1139 *= (1.0 + (0.5 * s114f)));
(sc9e = (1.0 - (0.550000012 * s114e)));
(sca1 = (((((s114d * s1151) * s1152) * 0.000600000028) - (s114f * 0.000199999995)) * s113b));
(sc9c = lerp(0.819999993, 0.419999987, s114d));
(sc9b = (1.0 - s114d));
}
else
{
if ((s1141 < 1.5))
{
(s1139 = lerp(s1147.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(sc9c = 0.360000014);
(sc9d = 0.550000012);
(sc9b = 0.0);
}
else
{
if ((s1141 >= 3.0))
{
(s1139 = f_tessutoCucito(_uvUvp, s1145.xyz, s1146.xyz, s1147.xyz, sca1, sc9c));
(sca1 *= s113b);
}
else
{
if ((s1143 >= 200.0))
{
float s13d6 = {0};
if ((_uvChi.x > 24.5))
{
(s13d6 = 1.0);
}
else
{
(s13d6 = 0.0);
}
(s1139 = f_rifinituraTuta(s1142, s1143, s1145.xyz, s1146.xyz, s1147.xyz, s1148, s13d6, sca1, sc9c, sc9d, sc9b));
(sca1 *= s113b);
}
else
{
(s1139 = (s1148 * 0.800000012));
float s1153 = ((smoothstep(0.0179999992, 0.00999999978, abs((s1144 - 0.400000006))) * step(0.379999995, frac((s1143 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1149)));
(s1139 *= (1.0 + (0.699999988 * s1153)));
(sca1 = (((-s1153) * 0.000199999995) * s113b));
(sc9c = 0.800000012);
}
}
}
}
}
else
{
if ((s1136 == 8))
{
float4 s1154 = f_grezza(55.0);
float4 s1155 = f_grezza(56.0);
float3 s1156 = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s1154.x * 4.0) + 0.5)))).xyz;
bool s13d7 = (_uvUvp.x > 0.200000003);
if (s13d7)
{
(s13d7 = (_uvUvp.y > 0.870000005));
}
bool s1158 = s13d7;
bool s13d9 = (!s1158);
if (s13d9)
{
(s13d9 = (_uvUvp.y > 0.61500001));
}
bool s13d8 = s13d9;
if (s13d8)
{
(s13d8 = (_uvRest.y > 1.54999995));
}
bool s1159 = s13d8;
float4 s115a = f_tinta(0.0);
if (s1158)
{
(s1139 = f_irideGente(s1156, f_lin_float4(f_grezza(57.0)), _uvUvp, s113a, _uvCav));
(sc9c = 0.159999996);
(sca0.xy = float2(0.5, 0.5));
}
else
{
if (s1159)
{
float s115b = (smoothstep(0.419999987, 0.600000024, (s1156.y / max(0.00999999978, s1156.x))) * smoothstep(0.0350000001, 0.119999997, s1156.x));
(s1139 = lerp((s1156 * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s1156.x))), s115b));
(sc9c = lerp(0.850000024, 0.25999999, s115b));
(sc9e = lerp(0.300000012, 1.0, s115b));
(sca2 = s115b);
}
else
{
(s1156 = lerp(float3(0.5, 0.223000005, 0.134000003), s1156, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s115c = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s149c = ((s115c.x - 0.0480000004) / 0.0240000002);
float s149d = ((s115c.y - 1.64600003) / 0.0219999999);
float s149e = (s115c.x / 0.0179999992);
float s149f = ((s115c.y - 1.648) / 0.0170000009);
float s115d = ((exp(((-(s149c * s149c)) - (s149d * s149d))) + ((0.899999976 * exp(((-(s149e * s149e)) - (s149f * s149f)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s115c.x)) * step(abs((s115c.y - 1.66499996)), 0.0399999991)));
(s1139 = ((s1156 * s115a.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s1139 = lerp(s1139, (s1139 * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s115d, 0.0, 1.0) * s1155.y) * 0.550000012)));
{
float s115e = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s115f = (smoothstep(1.70000005, 1.73500001, s115c.y) * s115e);
float s1160 = (smoothstep(1.625, 1.60000002, s115c.y) * s115e);
float s14a0 = ((s115c.x - 0.0340000018) / 0.0160000008);
float s14a1 = ((s115c.y - 1.67200005) / 0.00800000038);
float s1161 = (exp(((-(s14a0 * s14a0)) - (s14a1 * s14a1))) * s115e);
float s1162 = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s1139 *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s115f) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s1160)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s1161)) * (1.0 + (s1162 * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s1163 = f_tinta(5.0).xyz;
float3 s1164 = f_tinta(10.0).xyz;
float s1165 = {0.0};
float s1166 = {0.0};
float s1167 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s1168 = f_grezza(58.0);
float3 s1169 = f_testaModello_float4(_uvRest, s1168);
float s116a = abs(degrees(atan_emu(s1169.x, (s1169.z - 0.00800000038))));
float s116b = f_attaccatura(s116a, s1155.z);
float s116c = ((f_onde(vec2_ctor((s116a * 1.89999998), (s1169.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s116a * 5.0), (s1169.y * 160.0))) * 0.00600000005));
float s116d = (((s1169.y - s116b) + s116c) - 0.00800000038);
float s116e = ((smoothstep(-0.00400000019, 0.00999999978, s116d) * s1155.x) * (1.0 - (s1168.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s1169.y - (s116c * 2.0))))), smoothstep(68.0, 58.0, s116a)))));
float s116f = f_caso(floor((_uvUvp * 1500.0)));
(s116e *= lerp(lerp(0.349999994, 1.0, s116f), 1.0, smoothstep(0.449999988, 0.899999976, s1155.x)));
(s1139 = lerp(s1139, (lerp(s1163, s1139, (0.300000012 * s1168.w)) * lerp((0.579999983 + (0.360000014 * s1167)), 0.800000012, s1168.w)), clamp(s116e, 0.0, 0.970000029)));
(s1165 = s116e);
(sc9e *= (1.0 - (0.200000003 * s116e)));
}
float3 s1170 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s1171 = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(_uvUvp.x) * 2600.0))));
float s1172 = clamp(((max((s1170.y * s1154.y), (s1170.z * s1154.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s1171))), 0.0, 0.920000017);
(s1139 = lerp(s1139, lerp((s1164 * (0.699999988 + (0.400000006 * s1171))), (s1139 * 0.5), 0.180000007), s1172));
bool s13da = (f_grezza(58.0).x > 0.100000001);
if (s13da)
{
(s13da = (_uvRest.z > 0.0500000007));
}
if (s13da)
{
float4 s1173 = f_grezza(58.0);
float3 s1174 = f_testaModello_float4(_uvRest, s1173);
float s1175 = s1174.y;
float s1176 = abs(s1174.x);
float s1177 = ((1.69550002 + (0.00879999995 * sin((clamp(((s1176 - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s1176)));
float s1178 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s1176))));
float s1179 = (((smoothstep(s1178, (s1178 * 0.25), abs((s1175 - s1177))) * smoothstep(0.0115, 0.0199999996, s1176)) * smoothstep(0.0595000014, 0.0500000007, s1176)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s1176 * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s1139 = lerp(s1139, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s1179 * 0.720000029)));
}
{
float s117a = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s117a > 0.5))
{
float2 s117b = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s117c = ((_uvUvp.y * 1024.0) > 413.0);
float s13db = {0};
if (s117c)
{
(s13db = 18.5);
}
else
{
(s13db = 16.5);
}
float s117d = (s13db * sqrt(max(0.0, (1.0 - pow((s117b.x / 50.0), 2.20000005)))));
float s117e = (smoothstep(1.20000005, -1.20000005, (s117b.y - s117d)) * step(s117b.x, 50.0));
float s117f = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s1180 = (s117e * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s117f * 91.0), 2.0))));
float3 s13dc = {0, 0, 0};
if ((s117f < 0.400000006))
{
(s13dc = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s13dd = {0, 0, 0};
if ((s117f < 0.699999988))
{
(s13dd = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s13dd = float3(0.980000019, 0.660000026, 0.600000024));
}
(s13dc = s13dd);
}
float3 s1181 = s13dc;
(s1139 *= lerp(float3(1.0, 1.0, 1.0), s1181, s1180));
(s1166 = s117e);
}
}
(sc9c = lerp(0.5, 0.720000029, s1172));
(sc9c = lerp(sc9c, 0.300000012, s1166));
(sc9c = lerp(sc9c, 0.860000014, clamp(s1165, 0.0, 1.0)));
float s14a2 = (s115c.x / 0.0299999993);
(sc9c -= ((0.100000001 * exp((-(s14a2 * s14a2)))) * step(1.62, s115c.y)));
float2 s1182 = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(sca0.xy += ((s1182 * s1154.w) * 1.5));
(sca1 = (((s1167 * 0.000119999997) + ((s1172 * s1167) * 0.000600000028)) * s113b));
(s1139 = lerp(s1139, (s1139 * float3(0.899999976, 0.819999993, 0.800000012)), (s1154.w * 0.300000012)));
{
float2 s1183 = (_uvUvp * 1450.0);
float s1184 = (1.0 - smoothstep(0.349999994, 1.0, max(fwidth(s1183.x), fwidth(s1183.y))));
if ((s1184 > 0.00999999978))
{
float2 s1185 = floor(s1183);
float2 s1186 = ((frac(s1183) - 0.5) - ((vec2_ctor(f_caso(s1185), f_caso((s1185 + 5.0))) - 0.5) * 0.600000024));
float s14a3 = ((s115c.x - 0.0199999996) / 0.0299999993);
float s14a4 = ((s115c.y - 1.65499997) / 0.0350000001);
float s1187 = ((smoothstep(0.340000004, 0.0500000007, length(s1186)) * (0.349999994 + (0.649999976 * f_caso((s1185 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s14a3 * s14a3)) - (s14a4 * s14a4)))));
float s1188 = f_onde((_uvUvp * 210.0));
(sca1 -= (((s1187 * 5.99999985e-05) * s1184) * (1.0 - s1172)));
(s1139 *= (1.0 - ((s1187 * 0.129999995) * s1184)));
(sc9c += ((0.0799999982 * s1187) * s1184));
(s1139 *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s1188 - 0.5) * 1.20000005) * s1184)));
}
}
if ((s113a < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s1154.w, s113a, sca1, sc9c, sc9e);
}
}
}
}
else
{
bool s13de = (s1136 == 7);
if ((!s13de))
{
(s13de = (s1136 == 9));
}
if (s13de)
{
float3 s1189 = f_tinta(0.0).xyz;
if ((s1136 == 9))
{
(s1139 = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
float s118a = f_versoPolso();
(s1139 = ((lerp(s1139, float3(0.5, 0.223000005, 0.134000003), s118a) * s1189) * float3(1.85000002, 2.9000001, 3.5999999)));
(sc9c = 0.550000012);
(sca0 = lerp(sca0, float3(0.5, 0.5, 1.0), s118a));
(sc9e = lerp(sc9e, 1.0, s118a));
}
else
{
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = 1.0);
(s1139 = ((float3(0.5, 0.223000005, 0.134000003) * s1189) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s1139, s113a);
}
}
else
{
if ((s1135 == 12))
{
float4 s118b = f_tinta(0.0);
float4 s118c = f_tinta(1.0);
float4 s118d = f_tinta(2.0);
float s118e = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s118f = ((_uvUvp.y * 2.0) - 1.0);
float s1190 = max(fwidth(s118e), 0.00999999978);
float s1191 = max(fwidth(s118f), 0.00100000005);
float s1192 = (1.0 - smoothstep(0.600000024, 2.20000005, s1190));
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = 1.0);
float s1193 = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s1194 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s1195 = (smoothstep((0.0199999996 + s1191), (0.0199999996 - s1191), s118f) * smoothstep(9.0, 11.0, s118e));
float s1196 = (smoothstep((-9.0 - s1190), (-9.0 + s1190), s118e) * smoothstep((9.0 + s1190), (9.0 - s1190), s118e));
(s1139 = (s118b.xyz * (0.860000014 + (0.219999999 * s1193))));
(sc9c = 0.720000029);
(sca1 = (((s1194 - 0.5) * 0.000199999995) * s1192));
float s1197 = (step(0.5, frac((s118e * 0.550000012))) * (1.0 - s1195));
(s1139 *= (1.0 - ((0.0700000003 * s1197) * s1192)));
float s1198 = smoothstep(0.0500000007, 0.349999994, s118f);
float s1199 = ((s1198 * smoothstep(76.0, 80.0, s118e)) * smoothstep(102.0, 98.0, s118e));
float s119a = (abs((frac(((s118e - 104.0) / 11.5)) - 0.5)) * 11.5);
float s119b = ((s1198 * smoothstep(104.0, 106.0, s118e)) * smoothstep(1.60000002, 0.200000003, s119a));
(sca1 -= ((s119b * 0.0013) * s1192));
(s1139 *= (1.0 - ((0.400000006 * s119b) * s1192)));
(sc9e *= (1.0 - ((0.300000012 * s119b) * s1192)));
float s119c = min(min(abs((s118e - 78.0)), abs((s118e - 100.0))), abs((s118e - 40.0)));
float s119d = (s1198 * smoothstep(1.5, 0.200000003, s119c));
(sca1 += (((s1199 * 0.00120000006) * s1192) - ((s119d * 0.00100000005) * s1192)));
(s1139 = lerp(s1139, (s118c.xyz * (0.899999976 + (0.200000003 * s1193))), (s1199 * 0.850000024)));
(s1139 *= (1.0 - ((0.349999994 * s119d) * s1192)));
(s1139 = lerp(s1139, (s118c.xyz * ((0.620000005 + (0.300000012 * s1193)) + (0.180000007 * s1194))), s1195));
(sc9c = lerp(sc9c, 0.550000012, s1195));
(sca1 += ((s1195 * (((s1194 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s118e * 0.550000012) + (3.0 * s1193)))) * smoothstep(12.0, 40.0, s118e)))) * s1192));
float s119e = (smoothstep(0.100000001, 0.0199999996, abs((s118f - 0.0199999996))) * smoothstep(12.0, 16.0, s118e));
(sca1 -= ((s119e * 0.000899999985) * s1192));
(s1139 *= (1.0 - ((0.400000006 * s119e) * s1192)));
float s119f = ((smoothstep(0.0500000007, 0.0, abs((abs((s118f - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s118e / 3.4000001)))) * smoothstep(12.0, 16.0, s118e));
(s1139 = lerp(s1139, ((s1139 * 1.60000002) + 0.0500000007), ((s119f * 0.5) * s1192)));
(s1139 = lerp(s1139, (s118d.xyz * (0.850000024 + (0.200000003 * s1194))), s1196));
(sca1 += ((s1196 * 0.00139999995) * s1192));
if ((s118e < -9.0))
{
float s11a0 = sin((s118e * 1.70000005));
(sca1 += ((s11a0 * 0.000500000024) * s1192));
(s1139 *= (0.860000014 + ((0.100000001 * s11a0) * s1192)));
}
float3 s11a1 = (_uvRest * 1000.0);
float s11a2 = ((f_onde(vec2_ctor(((s11a1.x * 0.109999999) + (s11a1.z * 0.0500000007)), ((s11a1.y * 0.109999999) - (s11a1.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s11a1.x * 0.370000005) + (s11a1.z * 0.209999993)), ((s11a1.y * 0.349999994) - (s11a1.z * 0.239999995)))) * 0.400000006));
float s11a3 = (smoothstep(0.600000024, 0.74000001, s11a2) * s1198);
(s1139 = lerp(s1139, float3(0.800000012, 0.850000024, 0.910000026), ((s11a3 * smoothstep(60.0, 110.0, s118e)) * 0.419999987)));
(sc9c = lerp(sc9c, 0.860000014, (s11a3 * 0.600000024)));
}
else
{
if ((s1136 == 10))
{
float4 s11a4 = f_tinta(0.0);
(s1139 = s11a4.xyz);
(sc9c = s11a4.w);
float s11a5 = (_uvChi.x - 30.0);
float s11a6 = _uvRest.y;
float s11a7 = ((_uvUvp.y - 0.5) * 40.0);
float s11a8 = (fwidth((_uvUvp.x * 1000.0)) + fwidth((_uvRest.y * 1000.0)));
float s11a9 = (1.0 - smoothstep(0.5, 1.60000002, s11a8));
bool s11aa = (f_tinta((-s11a5)).w > 0.5);
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = clamp((0.620000005 + (s11a6 * 3.20000005)), 0.5, 1.0));
float s11ab = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s11ac = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s11ad = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s11a6 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s11a6 * 83.0))) * 0.349999994));
float2 s11ae = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s11af = ((s11ae.x * 0.246999994) + (s11ae.y * 0.968999982));
float s11b0 = ((s11ae.x * 0.968999982) - (s11ae.y * 0.246999994));
float s11b1 = (max(fwidth(s11af), fwidth(s11a6)) * 1000.0);
float s11b2 = (1.0 - smoothstep(0.5, 1.60000002, s11b1));
if ((s11a5 > 3.5))
{
(sc9d = 0.899999976);
(sc9c = (0.300000012 + (0.180000007 * s11ab)));
}
else
{
if ((s11a5 > 2.5))
{
(sc9c = 0.819999993);
(s1139 *= (0.800000012 + (0.400000006 * s11ab)));
(s1139 += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s11ad)) * step(s11a6, 0.0599999987)));
(sca1 = ((s11ac * 0.000300000014) * s11a9));
}
else
{
bool s13df = s11aa;
if (s13df)
{
(s13df = (s11a5 < 1.5));
}
if (s13df)
{
float s11b3 = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s14a5 = ((s11b3 - 0.0920000002) / 0.0299999993);
float s11b4 = ((exp((-(s14a5 * s14a5))) * smoothstep(0.0549999997, 0.0850000009, s11a6)) * smoothstep(0.135000005, 0.100000001, s11a6));
float s11b5 = sin(((s11b3 * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(sca1 = ((((s11ac - 0.5) * 0.000500000024) + ((s11b4 * s11b5) * 0.00100000005)) * s11a9));
(s1139 *= ((0.800000012 + (0.25999999 * s11ab)) + (0.159999996 * s11ac)));
(s1139 *= (1.0 - ((0.219999999 * s11b4) * smoothstep(0.200000003, -0.899999976, s11b5))));
float s11b6 = ((smoothstep(0.5, 0.779999971, s11ad) * max(smoothstep(0.135000005, 0.165000007, s11b3), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s11a6));
(s1139 = lerp(s1139, ((s1139 * 1.45000005) + 0.0350000001), (s11b6 * 0.699999988)));
(sc9c += ((0.100000001 * s11ac) + (0.119999997 * s11b6)));
if ((s11a5 > 0.5))
{
(sc9c = 0.850000024);
(sca1 += ((0.00079999998 * s11a9) * s11ac));
}
else
{
float s11b7 = ((((s11af - 0.145999998) + ((s11b0 * s11b0) * 9.0)) + ((s11a6 - 0.0700000003) * 0.349999994)) * 1000.0);
float s11b8 = (((s11af - 0.061999999) + ((s11a6 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s11b7) < abs(s11a7)))
{
(s11a7 = s11b7);
}
bool s13e0 = (abs(s11b0) > 0.0240000002);
if (s13e0)
{
(s13e0 = (abs(s11b8) < abs(s11a7)));
}
if (s13e0)
{
(s11a7 = s11b8);
}
(sca1 += (((smoothstep(-0.600000024, 0.400000006, s11b7) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s11b8) * step(0.0240000002, abs(s11b0))) * 0.000600000028)) * s11b2));
(s11a9 = max(s11a9, s11b2));
float s11b9 = abs((abs(s11a7) - 2.20000005));
float s13e1 = {0};
if ((abs((s11a7 - s11b7)) < 0.00999999978))
{
(s13e1 = (s11b0 * 1000.0));
}
else
{
float s13e2 = {0};
if ((abs((s11a7 - s11b8)) < 0.00999999978))
{
(s13e2 = (s11a6 * 1200.0));
}
else
{
(s13e2 = (_uvUvp.x * 1000.0));
}
(s13e1 = s13e2);
}
float s11ba = (smoothstep(0.75, 0.25, s11b9) * step(0.340000004, frac((s13e1 / 3.79999995))));
(sca1 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s11a7))) * s11a9));
(sca1 += ((0.000500000024 * s11ba) * s11a9));
(s1139 *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s11a7))) * s11a9)));
(s1139 = lerp(s1139, ((s1139 * 1.89999998) + 0.0599999987), ((s11ba * 0.75) * s11a9)));
}
}
else
{
if ((s11a5 > 1.5))
{
float s13e3 = {0};
if (s11aa)
{
(s13e3 = 0.800000012);
}
else
{
(s13e3 = 0.360000014);
}
(sc9c = s13e3);
if (s11aa)
{
(s1139 *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(sc9c = (s11a4.w + (0.100000001 * s11ab)));
(s1139 *= (0.930000007 + (0.100000001 * s11ab)));
if ((s11a5 < 0.5))
{
(sca1 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s11b0 - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s11a6)) * s11b2));
}
int s11bb = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s13e5 = (s11bb >= 0);
if (s13e5)
{
(s13e5 = (s11b0 > 0.0));
}
bool s13e4 = s13e5;
if (s13e4)
{
(s13e4 = (s11a6 < 0.109999999));
}
if (s13e4)
{
float s13e6 = {0};
if ((_uvRest.x > 0.0))
{
(s13e6 = -0.0120000001);
}
else
{
(s13e6 = 0.0120000001);
}
float2 s11bc = f_scritta_int(s11bb, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s11af), s11a6), vec2_ctor(s13e6, 0.0469999984), 0.0900000036);
float s11bd = smoothstep(0.25, 0.75, max(s11bc.x, s11bc.y));
float3 s13e7 = {0, 0, 0};
if ((dot(s11a4.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s13e7 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s13e7 = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s1139 = lerp(s1139, s13e7, s11bd));
}
float s11be = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s11a6));
(s1139 = lerp(s1139, ((s1139 * 0.699999988) + 0.159999996), ((s11be * 0.5) * s11a9)));
(sc9c += ((0.25 * s11be) * s11a9));
}
}
}
}
float s11bf = max(s11b1, (fwidth(s11b0) * 1000.0));
bool s13e8 = (!s11aa);
if (s13e8)
{
(s13e8 = (s113b > 0.00100000005));
}
if (s13e8)
{
float s11c0 = (s113b * (1.0 - smoothstep(0.540000021, 1.64999998, s11bf)));
float s11c1 = (s113b * (1.0 - smoothstep(1.70000005, 5.19999981, s11bf)));
float s11c2 = ((s11ac - 0.5) * s11c0);
float s11c3 = (s11ab - 0.5);
bool s11c4 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s11a5 < 1.5))
{
float s11c5 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s113b);
float s11c6 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s11a6 - 0.0260000005))));
float s11c7 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s11a6 - 0.119999997) - (0.0419999994 * s11af)))));
float s11c8 = (max(s11c6, s11c7) * s11c1);
float s11c9 = max(s11c5, (0.560000002 * s11c8));
(sc9e *= (1.0 - (0.560000002 * s11c9)));
float s11ca = max(smoothstep(0.103, 0.158000007, s11af), (1.0 - smoothstep(-0.108000003, -0.075000003, s11af)));
float s11cb = max(s11ca, smoothstep(0.0250000004, 0.0460000001, abs(s11b0)));
float s11cc = ((s11cb * (1.0 - smoothstep(0.0359999985, 0.0900000036, s11a6))) * smoothstep(0.319999993, 0.680000007, s11ad));
float s11cd = abs((frac(((((270.0 * s11a6) + (15.0 * s11af)) + (7.0 * abs(s11b0))) + (0.189999998 * s11c3))) - 0.5));
float s11ce = (((1.0 - smoothstep(0.0149999997, 0.140000001, s11cd)) * s11cc) * s11c0);
float3 s11cf = (s1139 * ((0.949999988 + (0.0719999969 * s11c3)) + (0.0520000011 * s11c2)));
(s11cf = lerp(s11cf, vec3_ctor(dot(s1139, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s1139 = (lerp(s1139, s11cf, s113b) * (1.0 - (0.379999995 * s11c9))));
(s1139 = lerp(s1139, ((s1139 * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s11ce * 0.709999979)));
float s13e9 = {0};
if ((s11a5 < 0.5))
{
(s13e9 = 0.540000021);
}
else
{
(s13e9 = 0.610000014);
}
float s11d0 = ((s13e9 + (0.0900000036 * s11c3)) + (0.0949999988 * s11c2));
float s11d1 = max(0.0, ((sc9c - s11a4.w) - (0.100000001 * s11ab)));
(sc9c = lerp(sc9c, (((s11d0 + (0.104999997 * s11cc)) + (0.100000001 * s11c9)) + s11d1), s113b));
(sca1 += (((0.00013 * s11c2) - (0.000220000002 * s11ce)) - (0.000349999988 * s11c8)));
}
else
{
if ((s11a5 > 3.5))
{
float s11d2 = abs((frac((((590.0 * s11a6) + (34.0 * s11af)) - (0.0799999982 * s11c3))) - 0.5));
float s11d3 = ((0.25 - s11d2) * s11c0);
float s13ea = {0};
if (s11c4)
{
(s13ea = 0.419999987);
}
else
{
(s13ea = 0.219999999);
}
float3 s11d4 = lerp(s1139, float3(0.460000008, 0.50999999, 0.560000002), s13ea);
(s1139 = (lerp(s1139, s11d4, s113b) * ((1.0 + (0.219999999 * s11d3)) + (0.0549999997 * s11c2))));
(sc9d = lerp(sc9d, 0.75999999, s113b));
(sc9c = lerp(sc9c, ((0.414999992 + (0.140000001 * s11d3)) + (0.0799999982 * s11c2)), s113b));
(sca1 += (s11d3 * 0.000150000007));
}
else
{
if ((s11a5 > 2.5))
{
float s11d5 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s11a6));
float s11d6 = smoothstep(0.0260000005, 0.0520000011, abs((s11af - 0.0109999999)));
float s11d7 = abs((frac(((56.0 * s11af) + (8.0 * abs(s11b0)))) - 0.5));
float s11d8 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s11d7)) * s11d5) * s11d6) * s11c1);
float s11d9 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s11a6)) * s11d6) * s113b);
(s1139 *= ((1.0 - (0.379999995 * s11d8)) + (0.100000001 * s11c2)));
(s1139 += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s11d9));
(sc9e *= (1.0 - (0.340000004 * s11d8)));
float s13eb = {0};
if (s11c4)
{
(s13eb = 0.74000001);
}
else
{
(s13eb = 0.860000014);
}
(sc9c = lerp(sc9c, ((s13eb + (0.0500000007 * s11c2)) - (0.119999997 * s11d8)), s113b));
(sca1 += ((0.000230000005 * s11c2) - (0.000850000011 * s11d8)));
}
else
{
float s11da = ((0.25 - abs((frac(((242.0 * s11a6) + (15.0 * s11b0))) - 0.5))) * s11c0);
(s1139 *= ((1.0 + (0.180000007 * s11da)) + (0.0649999976 * s11c2)));
(sc9c = lerp(sc9c, ((0.50999999 + (0.0649999976 * s11c3)) + (0.115000002 * s11da)), s113b));
(sca1 += (0.000300000014 * s11da));
}
}
}
}
float s11db = ((f_onde(vec2_ctor(((s11af * 62.0) + (s11a6 * 21.0)), ((s11b0 * 74.0) + (s11a6 * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s11af * 171.0) - (s11a6 * 60.0)), ((s11b0 * 160.0) + (s11a6 * 214.0)))) * 0.379999995));
float s11dc = ((smoothstep(0.0489999987, 0.00600000005, (s11a6 + (0.0340000018 * (s11db - 0.5)))) * smoothstep(0.560000002, 0.689999998, s11db)) * step(0.00150000001, s11a6));
(s1139 = lerp(s1139, float3(0.779999971, 0.829999983, 0.899999976), (s11dc * 0.779999971)));
(sc9c = lerp(sc9c, 0.860000014, s11dc));
(sc9d *= (1.0 - s11dc));
(sca1 += ((s11dc * 0.000600000028) * s11b2));
if (s11aa)
{
(s1139 *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s11a6))));
}
}
else
{
if ((s1136 == 20))
{
float s11dd = (_uvUvp.x * 32.0);
float s11de = floor(s11dd);
float s11df = clamp(((frac(s11dd) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s11e0 = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s11e1 = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s11e2 = (_uvChi.x - (s11e1 * 5.0));
float3 s11e3 = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s11e1 * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s11e3 = max(s11e3, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s13ec = (s11e2 > 0.5);
if (s13ec)
{
(s13ec = (s11e2 < 1.5));
}
if (s13ec)
{
(s1139 = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s11df * 22.0)))))));
(sc9c = 0.800000012);
}
else
{
float s11e4 = step(1.5, s11e1);
float s11e5 = floor((s11de / 8.0));
float s13ed = {0};
if ((s11e5 < 0.5))
{
(s13ed = 5.0);
}
else
{
float s13ee = {0};
if ((s11e5 < 1.5))
{
(s13ee = 12.0);
}
else
{
float s13ef = {0};
if ((s11e5 < 2.5))
{
(s13ef = 34.0);
}
else
{
(s13ef = 64.0);
}
(s13ee = s13ef);
}
(s13ed = s13ee);
}
float s11e6 = s13ed;
float s11e7 = step(1.5, s11e5);
float s11e8 = ((s11df * s11e6) + (((s11df * (1.0 - s11df)) * s11e6) * ((0.135000005 * sin((((s11e0 * (7.0 + (s11e4 * 2.0))) + s11de) + (2.5999999 * s11df)))) + ((s11e7 * 0.0500000007) * sin((((s11e0 * 13.0) + (s11df * 9.0)) + (s11de * 2.0)))))));
float s11e9 = floor(s11e8);
float s11ea = f_caso(vec2_ctor((s11e9 + 0.5), (s11de + 0.5)));
float s11eb = f_caso(vec2_ctor(((s11de * 3.0) + 1.5), (s11e9 + 7.5)));
float s11ec = max(fwidth(s11e8), 0.00100000005);
float s11ed = f_caso(vec2_ctor((floor((s11e8 / 5.0)) + 0.5), (s11de + 9.5)));
float s11ee = step(floor((_uvUvp.y * 16.0)), 0.5);
float s11ef = (s113b * (1.0 - smoothstep(0.5, 1.39999998, s11ec)));
if ((s11e1 == 2.0))
{
float s11f0 = (s113b * (1.0 - s11ef));
(s11ea = lerp(s11ea, (0.349999994 + (0.300000012 * frac((s11de * 0.617999971)))), (0.730000019 * s11f0)));
(s11eb = lerp(s11eb, 0.5, (0.519999981 * s11f0)));
}
if ((s113a < 14.0))
{
float s11f1 = max(fwidth(s11e0), 0.00400000019);
float s11f2 = smoothstep(lerp(0.550000012, 0.219999999, s11ee), 1.0, s11e0);
float s11f3 = smoothstep(0.289999992, 0.50999999, abs((s11df - 0.5)));
float s13f0 = {0};
if ((s11e4 > 0.5))
{
(s13f0 = (0.460000008 + (0.540000021 * s11ea)));
}
else
{
(s13f0 = (0.660000026 + (0.340000004 * s11ea)));
}
float s11f4 = (clamp((((lerp(s13f0, (1.0 - (0.460000008 * ((0.349999994 * s11ea) + (0.649999976 * s11ed)))), s11e7) - s11e0) / s11f1) + 0.5), 0.0, 1.0) * clamp((((s11e0 - (lerp(lerp(0.159999996, 0.0700000003, s11ee), 0.300000012, ((step(1.5, s11e1) * step(s11e1, 2.5)) * step(0.5, s11e5))) * s11eb)) / s11f1) + 0.5), 0.0, 1.0));
float s13f1 = {0};
if ((s11e5 < 0.5))
{
(s13f1 = 0.620000005);
}
else
{
float s13f2 = {0};
bool s13f3 = (s11e1 > 1.5);
if (s13f3)
{
(s13f3 = (s11e1 < 2.5));
}
if (s13f3)
{
(s13f2 = 0.340000004);
}
else
{
(s13f2 = 0.540000021);
}
(s13f1 = s13f2);
}
float s11f5 = (s13f1 - ((lerp(0.460000008, 0.219999999, (step(1.5, s11e1) * step(s11e1, 2.5))) * max(max(s11f2, (s11f3 * smoothstep(0.119999997, 0.5, s11e0))), ((s11e7 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s11e0)))) * (0.349999994 + lerp(s11eb, ((s11ed * 0.600000024) + (s11eb * 0.600000024)), s11e7))));
float s11f6 = (((s11f5 - abs((frac(s11e8) - 0.5))) / s11ec) + 0.5);
(s11f4 *= lerp(lerp(1.0, min(1.0, (2.0 * s11f5)), s113b), clamp(s11f6, 0.0, 1.0), s11ef));
if ((s11f4 < 0.119999997))
{
discard;
}
(s1038 = smoothstep(0.119999997, 0.75, s11f4));
}
float s13f4 = {0};
bool s13f5 = (s11e1 > 1.5);
if (s13f5)
{
(s13f5 = (s11e1 < 2.5));
}
if (s13f5)
{
(s13f4 = 0.720000029);
}
else
{
float s13f6 = {0};
if ((s11e5 < 0.5))
{
(s13f6 = 0.74000001);
}
else
{
(s13f6 = 0.360000014);
}
(s13f4 = s13f6);
}
float s13f7 = {0};
if ((s11e2 > 2.5))
{
(s13f7 = 1.20000005);
}
else
{
float s13f8 = {0};
if ((s11e2 > 1.5))
{
(s13f8 = 0.720000029);
}
else
{
(s13f8 = 1.0);
}
(s13f7 = s13f8);
}
float s14a6 = (abs((frac(s11e8) - 0.5)) * 2.0);
(s1139 = ((((((s11e3 * lerp(lerp(s13f4, 0.899999976, s11ee), 1.0, smoothstep(0.0, 0.419999987, s11e0))) * lerp(1.0, (0.620000005 + (0.75999999 * s11ea)), (0.25 + (0.75 * s11ef)))) * lerp(1.0, (0.74000001 + (0.519999981 * s11ed)), (s11e7 * (0.400000006 + (0.600000024 * s113b))))) * (1.0 - ((0.300000012 * s11ef) * (s14a6 * s14a6)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s11e8 * 0.449999988) * 11.0) / s11e6) + s11de), (s11e0 * 9.0)))))) * s13f7));
(s1139 += ((s11e3 * 0.100000001) * smoothstep(0.550000012, 1.0, s11e0)));
float s13f9 = {0};
bool s13fa = (s11e2 > 1.5);
if (s13fa)
{
(s13fa = (s11e2 < 2.5));
}
if (s13fa)
{
(s13f9 = 0.449999988);
}
else
{
(s13f9 = 1.0);
}
(s1037 = ((s13f9 * smoothstep(0.0199999996, 0.300000012, s11e0)) * (0.600000024 + (0.800000012 * s11ea))));
(sc9c = 0.680000007);
{
float s11f7 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s11f7 > 0.00999999978))
{
float s13fb = {0};
bool s13fc = (s11e1 > 1.5);
if (s13fc)
{
(s13fc = (s11e1 < 2.5));
}
if (s13fc)
{
(s13fb = 1.0);
}
else
{
(s13fb = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s11f8 = ((s13fb * s11f7) * smoothstep(0.300000012, 0.949999988, ((s11e0 + (0.5 * (s11ea - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s1139 = lerp(s1139, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s11f8)));
(s1037 *= (1.0 - s11f8));
}
}
(sc9e = lerp(lerp(0.449999988, 0.949999988, s11ee), 1.0, smoothstep(0.0, 0.5, s11e0)));
float3 s11f9 = f_fibraCapelli(s11df, s11e0, s11de, s11ef, s11e4, s11e6);
(s1139 *= (s11f9.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s11e0)), s113b)));
if ((s11e1 == 2.0))
{
float s11fa = smoothstep(0.200000003, 0.699999988, dot(s11e3, float3(0.213, 0.714999974, 0.0719999969)));
float s11fb = max(s1139.x, max(s1139.y, s1139.z));
float s11fc = smoothstep(0.0199999996, 0.300000012, s11e0);
float s11fd = smoothstep(0.579999983, 0.980000019, s11e0);
(s1139 *= lerp(1.0, ((0.779999971 + (0.219999999 * s11fc)) / (1.0 + (0.670000017 * max(0.0, (s11fb - 0.400000006))))), s113b));
(s1037 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s11fa) * (1.0 - (0.419999987 * s11fd))), s113b));
(sc9c += (0.0799999982 * s113b));
(s1038 *= lerp(1.0, ((0.600000024 + (0.400000006 * s11fc)) * (1.0 - (0.319999993 * s11fd))), s113b));
}
bool s13fd = (s11e2 > 3.5);
if (s13fd)
{
(s13fd = (s11e1 == 1.0));
}
if (s13fd)
{
(s1139 *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s11e0)));
(sc9c = 0.75999999);
(s1037 *= 0.25999999);
}
(s1035 = vec3_ctor(((frac(s11e8) - 0.5) + s11f9.y), ((s11ea - 0.5) + s11f9.z), s11ef));
}
}
else
{
if ((s1136 == 6))
{
float3 s11fe = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s11ff = f_tinta(0.0);
float s1200 = ((s11fe.y * 0.949999988) + ((s11fe.x - 0.5) * 1.5));
bool s13fe = (s113a < 14.0);
if (s13fe)
{
(s13fe = (s1200 < 0.340000004));
}
if (s13fe)
{
discard;
}
{
float s1201 = f_grezza(56.0).w;
bool s13ff = (s1201 > 0.200000003);
if (s13ff)
{
(s13ff = (s1201 < 0.5));
}
if (s13ff)
{
float s1400 = {0};
if ((s1201 > 0.349999994))
{
(s1400 = 1.24000001);
}
else
{
(s1400 = 1.0);
}
float s1202 = s1400;
float s1203 = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s1202));
if ((abs((_uvRest.y - s1203)) < (0.0329999998 * s1202)))
{
discard;
}
}
bool s1401 = (s1201 > 0.5);
if (s1401)
{
float s1402 = {0};
if ((s1201 > 0.899999976))
{
(s1402 = 1.64999998);
}
else
{
(s1402 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s1401 = (_uvRest.y > s1402));
}
if (s1401)
{
discard;
}
}
{
float s1204 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s1205 = ((f_onde(vec2_ctor((s1204 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s1204 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s11fe.x = lerp(s11fe.x, clamp(((s11fe.x * 0.550000012) + (s1205 * 0.550000012)), 0.0, 1.0), s113b));
}
(s1139 = ((s11ff.xyz * ((0.200000003 + ((1.54999995 * s11fe.x) * s11fe.x)) + (0.150000006 * s11fe.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(sc9c = lerp(0.620000005, 0.460000008, s11fe.x));
(sc9f = 0.349999994);
(sca1 = ((s11fe.x * 0.00219999999) * s113b));
(sc9e *= (0.449999988 + (0.550000012 * s11fe.x)));
}
else
{
float3 s1206 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s1135, 7)))).xyz;
float4 s1207 = f_tinta(0.0);
if (s1137)
{
float3 s1208 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s1207 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s1209 = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s1207.xyz = lerp(s1207.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s1208 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s1209)), smoothstep(1.04999995, 0.850000024, (length(((s1208 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s1209)))));
(s1207.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s1208 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s1139 = s1207.xyz);
(sc9c = s1207.w);
bool s120a = (s1135 < 6);
bool s1403 = s1140;
if (s1403)
{
(s1403 = (s1135 < 2));
}
if (s1403)
{
(s1206.y = 0.0);
}
float s1404 = {0};
if ((s1136 == 15))
{
(s1404 = 0.620000005);
}
else
{
(s1404 = 1.0);
}
(sc9b = s1404);
float4 s120b = f_tinta(1.0);
float4 s120c = f_tinta(2.0);
float4 s120d = f_tinta(3.0);
if ((s1136 == 2))
{
bool s1405 = (s1135 == 2);
if (s1405)
{
(s1405 = (_uvUvp.y > 0.977999985));
}
bool s120e = s1405;
bool s1407 = (s1135 == 2);
if (s1407)
{
(s1407 = (_uvUvp.y > 0.644999981));
}
bool s1406 = s1407;
if (s1406)
{
(s1406 = (!s120e));
}
bool s120f = s1406;
float s1210 = abs(_uvRest.x);
float2 s1408 = {0, 0};
if ((s1135 == 2))
{
float2 s1409 = {0, 0};
if (s120f)
{
(s1409 = vec2_ctor((atan_emu((((s1210 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s1210) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s1210))));
}
else
{
(s1409 = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s1408 = s1409);
}
else
{
(s1408 = (_uvRest.xy * 11.0));
}
float2 s1211 = s1408;
bool s140a = s120e;
if (s140a)
{
(s140a = (_uvUvp.x > 0.119999997));
}
if (s140a)
{
(s1211 += float2(0.310000002, 0.430000007));
}
float2 s1212 = frac(s1211);
float2 s1213 = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s1212) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s1212));
float2 s1214 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s1212) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s1212));
float s1215 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s113c.x + s113c.y) * 0.219999999))))), s113b);
(s1139 = lerp(s1139, s120b.xyz, ((0.5 * s1213.x) * s1215)));
(s1139 = lerp(s1139, s120b.xyz, ((0.5 * s1213.y) * (1.79999995 - s1215))));
(s1139 = lerp(s1139, s120c.xyz, (0.600000024 * max(s1214.x, s1214.y))));
}
else
{
if ((s1136 == 3))
{
bool s140b = (s1135 == 2);
if (s140b)
{
(s140b = (_uvUvp.y > 0.644999981));
}
bool s1216 = s140b;
float s1217 = abs(_uvRest.x);
float s1218 = ((((s1217 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s140c = {0};
if (s1216)
{
(s140c = lerp(_uvRest.y, (1.42999995 - s1218), smoothstep(0.0, 0.075000003, (s1218 + 0.0120000001))));
}
else
{
(s140c = _uvRest.y);
}
float s1219 = s140c;
float s121a = (atan_emu((((s1217 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s1218 * 0.149000004))) * 0.636600018);
float s121b = step(abs((s1219 - 1.34000003)), 0.0549999997);
float s121c = (step(abs((s1219 - 1.26199996)), 0.00999999978) + step(abs((s1219 - 1.41799998)), 0.00999999978));
float s140d = {0};
if (s1216)
{
(s140d = (s121a + 0.5));
}
else
{
(s140d = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s121d = vec2_ctor(s140d, (((s1219 - 1.34000003) / 0.109999999) + 0.5));
float s121e = (s121b * f_norve(s121d));
(s121e = max(s121e, (s121c * step(0.5, frac(((s121d.x * 6.0) + (step(0.5, frac((s1219 * 100.0))) * 0.5)))))));
float s140e = {0};
if (s1216)
{
(s140e = (s121a * 3.0));
}
else
{
(s140e = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s121f = (((1.0 - s121b) * step(length((frac(vec2_ctor(s140e, (s1219 * 24.0))) - 0.5)), 0.109999999)) * step(s1219, 1.24000001));
(s1139 = lerp(s1139, s120b.xyz, clamp((s121e + s121f), 0.0, 1.0)));
(s1139 = lerp(s1139, s120c.xyz, (s121c * (1.0 - s121e))));
}
else
{
if ((s1136 == 4))
{
float s1220 = (_uvRest.y + (_uvRest.x * 0.550000012));
float s1221 = frac(((s1220 * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s140f = {0, 0, 0};
if ((s1221 < 0.300000012))
{
(s140f = s1207.xyz);
}
else
{
float3 s1410 = {0, 0, 0};
if ((s1221 < 0.5))
{
(s1410 = s120b.xyz);
}
else
{
float3 s1411 = {0, 0, 0};
if ((s1221 < 0.620000005))
{
(s1411 = s120c.xyz);
}
else
{
float3 s1412 = {0, 0, 0};
if ((s1221 < 0.800000012))
{
(s1412 = s120d.xyz);
}
else
{
(s1412 = s1207.xyz);
}
(s1411 = s1412);
}
(s1410 = s1411);
}
(s140f = s1410);
}
(s1139 = s140f);
float s1222 = (step(0.800000012, s1221) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s1139 = lerp(s1139, s120c.xyz, s1222));
}
else
{
if ((s1136 == 12))
{
float2 s1223 = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s1224 = floor(s1223);
float2 s1225 = ((frac(s1223) - 0.5) - ((vec2_ctor(f_caso(s1224), f_caso((s1224 + 9.0))) - 0.5) * 0.5));
float s1226 = length(s1225);
float s1227 = atan_emu(s1225.y, s1225.x);
float s1228 = smoothstep(0.0199999996, -0.0199999996, ((s1226 - 0.200000003) - (0.0599999987 * cos((s1227 * 5.0)))));
(s1139 = lerp(s1139, s120c.xyz, (s1228 * 0.899999976)));
(s1139 = lerp(s1139, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s1226)));
}
else
{
if ((s1136 == 13))
{
float2 s1229 = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s122a = ((f_onde(s1229) * 0.699999988) + (f_onde((s1229 * 2.29999995)) * 0.300000012));
(s1139 = lerp(s1139, s120b.xyz, smoothstep(0.5, 0.519999981, s122a)));
}
else
{
if ((s1136 == 14))
{
float2 s122b = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s122c = floor(s122b);
float2 s122d = (frac(s122b) - 0.5);
float s122e = length((s122d + ((vec2_ctor(f_caso(s122c), f_caso((s122c + 3.0))) - 0.5) * 0.400000006)));
(s1139 = lerp(s1139, s120b.xyz, ((smoothstep(0.400000006, 0.340000004, s122e) * smoothstep(0.159999996, 0.219999999, s122e)) * step(0.25, (f_caso((s122c + 5.0)) + (0.300000012 * sin((atan_emu(s122d.y, s122d.x) * 3.0))))))));
(s1139 = lerp(s1139, ((s120c.xyz * 0.600000024) + (s1139 * 0.300000012)), smoothstep(0.200000003, 0.140000001, s122e)));
}
else
{
if ((s1136 == 16))
{
(s1139 = lerp(s1139, s120b.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s1413 = s120a;
if (s1413)
{
(s1413 = (s1136 != 5));
}
if (s1413)
{
bool s122f = (s1135 == 5);
bool s1230 = (s1135 == 2);
bool s1417 = (!s1230);
if (s1417)
{
(s1417 = (!s122f));
}
bool s1416 = s1417;
if (s1416)
{
(s1416 = (s1136 != 4));
}
bool s1415 = s1416;
if (s1415)
{
(s1415 = (s1136 != 13));
}
bool s1414 = s1415;
if (s1414)
{
(s1414 = (s1136 != 14));
}
if (s1414)
{
(s1139 = lerp(s1139, s120b.xyz, smoothstep(0.400000006, 0.600000024, s1206.x)));
}
if (s122f)
{
(s1036 = f_dirndl(s1139, s120b.xyz, s120d.xyz, s113b));
if ((_uvRest.y > 0.99000001))
{
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.800000012));
(sc9e = lerp(sc9e, 1.0, 0.699999988));
}
}
else
{
if ((!s1230))
{
(s1139 = lerp(s1139, s120c.xyz, smoothstep(0.400000006, 0.600000024, s1206.y)));
}
}
bool s141b = s1230;
if (s141b)
{
(s141b = (_uvUvp.y < 0.977999985));
}
bool s141a = s141b;
if (s141a)
{
(s141a = (s120d.w > 0.0199999996));
}
bool s1419 = s141a;
if (s1419)
{
(s1419 = (_uvRest.y < 1.53999996));
}
bool s1418 = s1419;
if (s1418)
{
(s1418 = (abs(_uvRest.x) < 0.170000002));
}
if (s1418)
{
float s1231 = abs(_uvRest.x);
float s141c = {0};
if ((_uvRest.z > 0.0))
{
(s141c = 0.0879999995);
}
else
{
(s141c = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s1232 = s141c;
float s1233 = max(fwidth(s1231), 0.00039999999);
float s1234 = smoothstep((0.0175000001 + s1233), (0.0175000001 - s1233), abs((s1231 - s1232)));
float s1235 = max(fwidth(_uvRest.y), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s1234 = max(s1234, (smoothstep((0.0189999994 + s1235), (0.0189999994 - s1235), abs((_uvRest.y - 1.28499997))) * step(s1231, 0.0879999995))));
}
float s1236 = (((smoothstep(0.0144999996, 0.0135000004, abs((s1231 - s1232))) * smoothstep(0.0115, 0.0125000002, abs((s1231 - s1232)))) * s113b) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s1139 = lerp(s1139, ((s120d.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s1236))), s1234));
(sc9c = lerp(sc9c, 0.5, s1234));
(sca1 += (s1234 * 0.00159999996));
}
else
{
bool s141e = s1230;
if (s141e)
{
(s141e = (s1136 == 2));
}
bool s141d = s141e;
if (s141d)
{
(s141d = (s1206.y > 0.5));
}
if (s141d)
{
(s1139 *= 0.800000012);
}
}
bool s141f = (s1135 == 1);
if (s141f)
{
(s141f = (s1206.z > 0.5));
}
if (s141f)
{
(s1139 = (s120b.xyz * 0.699999988));
}
}
bool s1421 = (s1136 == 1);
if ((!s1421))
{
(s1421 = (s1136 == 3));
}
bool s1420 = s1421;
if ((!s1420))
{
bool s1424 = (s1135 == 7);
if (s1424)
{
(s1424 = (s1136 == 0));
}
bool s1423 = s1424;
if (s1423)
{
(s1423 = (_uvChi.x > 34.5));
}
bool s1422 = s1423;
if (s1422)
{
(s1422 = (_uvChi.x < 39.5));
}
(s1420 = s1422);
}
if (s1420)
{
float2 s1237 = (s113c * float2(0.200000003, 0.239999995));
float s1238 = abs((frac(s1237.x) - 0.5));
float s1239 = (sqrt(max(0.0, (0.25 - (s1238 * s1238)))) * (0.699999988 + (0.300000012 * sin(((s1237.y + (s1238 * 1.39999998)) * 6.28299999)))));
(sca1 = (((s1239 * 0.00159999996) * s113b) * step(float_ctor_int(s1135), 6.0)));
(s1139 *= lerp(1.0, (0.720000029 + (0.620000005 * s1239)), s113b));
(sc9c = 0.920000017);
(sc9f = 0.550000012);
}
else
{
if ((s1136 == 5))
{
float s123a = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s123b = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s1135 < 6))
{
(s1139 = lerp(s1139, s120b.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s1135), 2.0))));
}
(s1139 *= lerp(0.949999988, ((0.5 + (0.550000012 * s123a)) + (0.349999994 * s123b)), ((s113b * 0.600000024) + 0.400000006)));
(sca1 = (((s123a * 0.00200000009) + (s123b * 0.00300000003)) * s113b));
(sc9c = 0.970000029);
(sc9f = 1.0);
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s1136 == 11))
{
float s123c = ((f_onde((s113c * 0.159999996)) * 0.600000024) + (f_onde((s113c * 0.449999988)) * 0.400000006));
(s1139 *= (0.75 + (0.400000006 * s123c)));
(sca1 = ((s123c * 0.000600000028) * s113b));
(sc9c = (0.620000005 + (0.200000003 * s123c)));
float s1425 = {0};
if ((s1135 == 4))
{
(s1425 = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s1425 = 0.0);
}
float s123d = s1425;
(s1139 *= (1.0 + (0.0 * s123d)));
bool s1426 = (s1135 == 4);
if (s1426)
{
(s1426 = (_uvChi.x == 20.0));
}
if (s1426)
{
f_cuoioGente(s1139, max(fwidth(s113c.x), fwidth(s113c.y)), s113b);
}
}
else
{
if ((s1136 == 17))
{
(sc9c = 0.949999988);
(sc9f = 0.5);
float s123e = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s1139 *= (0.879999995 + (0.200000003 * s123e)));
(sca1 = ((s123e * 0.00039999999) * s113b));
}
else
{
float4 s123f = f_grezza(59.0);
float s1240 = {0};
float s1241 = step(0.5, s123f.z);
float s1242 = max(fwidth(s113c.x), fwidth(s113c.y));
float s1243 = (1.0 - smoothstep(0.280000001, 0.75, s1242));
float s1244 = (1.0 - smoothstep(1.20000005, 4.0, s1242));
float s1245 = f_onde((s113c * 0.0350000001));
float s1246 = ((f_onde((s113c * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s113c * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s1247 = (1.0 - (abs(((f_onde(((s113c * 0.061999999) + 3.0)) + (0.5 * f_onde((s113c * 0.150000006)))) - 0.75)) * 1.60000002));
float s1248 = sin(((s113c.x + s113c.y) * 3.5999999));
float s1249 = max(smoothstep(0.419999987, 0.469999999, abs((frac((s113c.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s113c.y / 6.0)) - 0.5))));
if ((s1136 == 15))
{
(sca1 = ((((0.000479999988 * s1247) * s1244) + (0.000300000014 * f_onde((s113c * 0.219999999)))) * s113b));
(sc9c = (0.620000005 + (0.119999997 * (s1246 - 0.5))));
(sc9f = 0.119999997);
(s1240 = (((0.899999976 + (0.159999996 * s1245)) * (1.0 + ((s1248 * 0.0700000003) * s1243))) * lerp(1.0, (0.899999976 + (0.200000003 * s1246)), s1244)));
}
else
{
(sca1 = ((((lerp((s1248 * 5.99999985e-05), (s1249 * 9.99999975e-05), s1241) * s1243) + ((lerp(0.000220000002, 0.000620000006, s1241) * s1247) * s1244)) + (0.000549999997 * f_onde((s113c * float2(0.0500000007, 0.0340000018))))) * s113b));
(s1240 = (((0.899999976 + (0.159999996 * s1245)) * lerp(1.0, (0.800000012 + (0.400000006 * s1246)), (s1244 * 0.800000012))) * (1.0 + (lerp((s1248 * 0.100000001), ((-s1249) * 0.129999995), s1241) * s1243))));
(sc9c = clamp((max(sc9c, lerp(0.819999993, 0.699999988, s1241)) + (0.100000001 * (s1246 - 0.5))), 0.600000024, 0.949999988));
(sc9f = lerp(0.300000012, 0.100000001, s1241));
}
bool s1428 = (s1135 < 2);
if (s1428)
{
(s1428 = (_uvChi.x == 15.0));
}
bool s1427 = s1428;
if (s1427)
{
bool s1429 = (s1136 == 0);
if ((!s1429))
{
(s1429 = (s1136 == 15));
}
(s1427 = s1429);
}
if (s1427)
{
f_giaccaNeve_int(s1139, s1207.xyz, s120b.xyz, s120d.xyz, (int_ctor(((s123f.w * 255.0) + 0.5)) - 1), (s1136 == 15), (s1241 > 0.5), s1242, s113b, s1246, s1247, smoothstep(0.400000006, 0.600000024, s1206.y));
}
bool s142b = (s1135 == 2);
if (s142b)
{
(s142b = (_uvChi.x == 15.0));
}
bool s142a = s142b;
if (s142a)
{
bool s142c = (s1136 == 0);
if ((!s142c))
{
(s142c = (s1136 == 2));
}
(s142a = s142c);
}
if (s142a)
{
float4 s124a = f_grezza(19.0);
int s124b = int_ctor(((s124a.w * 255.0) + 0.5));
if ((_uvUvp.y > 0.977999985))
{
f_collettoGente(s1139, (_uvUvp.x > 0.5), s1242, s113b);
}
else
{
bool s142d = (s124b > 0);
if (s142d)
{
(s142d = (s124b < 4));
}
if (s142d)
{
f_camiciaGente_int(s1139, f_lin_float4(s124a), s124b, s1242, s113b, (s120d.w > 0.0199999996));
}
}
}
bool s142f = (s1135 == 3);
if (s142f)
{
(s142f = (_uvChi.x == 25.0));
}
bool s142e = s142f;
if (s142e)
{
bool s1431 = (s1136 == 0);
if ((!s1431))
{
(s1431 = (s1136 == 4));
}
bool s1430 = s1431;
if ((!s1430))
{
(s1430 = (s1136 == 19));
}
(s142e = s1430);
}
if (s142e)
{
float4 s124c = f_grezza(29.0);
int s1432 = {0};
if ((s1136 == 0))
{
(s1432 = (int_ctor(((s124c.w * 255.0) + 0.5)) - 1));
}
else
{
(s1432 = -1);
}
int s124d = s1432;
if ((s124d < 7))
{
f_calzoniNeve_int(s1139, s1207.xyz, f_lin_float4(s124c), s124d, s1242, s113b, s1246);
}
}
(s1139 *= s1240);
}
}
}
}
if (s1137)
{
float3 s124e = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s124f = length(((s124e - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s1250 = length(((s124e - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s1251 = max((abs((s124e.x - 0.00899999961)) / 0.00850000046), max((abs((s124e.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s124e.z) / 0.00100000005)));
bool s1433 = (s124f < 1.0);
if ((!s1433))
{
(s1433 = (s1250 < 1.0));
}
if (s1433)
{
(s1139 = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s1434 = {0};
if ((s124f < 1.0))
{
(s1434 = 0.0599999987);
}
else
{
(s1434 = 0.319999993);
}
(sc9c = s1434);
(sca1 = 0.0);
(sc9f = 0.0);
}
else
{
if ((s1251 < 1.0))
{
(s1139 = f_lin_float4(f_grezza(39.0)));
(sc9c = 0.300000012);
(sca1 = 0.0);
(sc9f = 0.0);
}
}
}
if ((s1135 == 5))
{
(sca1 += s1036);
}
bool s1435 = s113f;
if (s1435)
{
(s1435 = (_uvCav > -5.0));
}
if (s1435)
{
float s1436 = {0};
if ((_uvChi.x > 45.5))
{
(s1436 = 0.400000006);
}
else
{
(s1436 = 1.0);
}
float s1252 = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s1436, _uvCopre.z);
(sc9e *= lerp(0.349999994, 1.0, s1252));
(s1139 *= lerp(0.550000012, 1.0, s1252));
}
bool s1437 = s113f;
if (s1437)
{
(s1437 = (s113b > 0.00999999978));
}
if (s1437)
{
(sca1 += f_cappuccio(s1139, (_uvChi.x - 45.0), (s1136 == 15), s113b));
}
bool s143b = (_uvChi.x >= 15.0);
if (s143b)
{
(s143b = (_uvChi.x <= 25.0));
}
bool s143a = s143b;
if ((!s143a))
{
(s143a = (_uvChi.x == 45.0));
}
bool s1439 = s143a;
if (s1439)
{
(s1439 = (s1135 < 6));
}
bool s1438 = s1439;
if (s1438)
{
(s1438 = (s1136 != 5));
}
if (s1438)
{
float s143c = {0};
if ((_uvChi.x == 25.0))
{
(s143c = 0.850000024);
}
else
{
(s143c = 0.800000012);
}
float s1253 = s143c;
float s143d = {0};
if ((s1136 == 15))
{
(s143d = 0.720000029);
}
else
{
(s143d = s1253);
}
(sc9c = max(sc9c, s143d));
}
if ((s1136 == 19))
{
float3 s1254 = (s120c.xyz * (0.879999995 + (0.219999999 * f_onde((s113c * 0.5)))));
float s1255 = abs(_uvRest.x);
float s1256 = _uvRest.y;
bool s143e = (s1135 != 13);
if (s143e)
{
(s143e = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s143e)
{
(s1139 = f_mimeticaGente(s1139, s120b.xyz));
}
bool s143f = (s1135 == 0);
if (s143f)
{
(s143f = (_uvCav < 1.01999998));
}
if (s143f)
{
bool s1257 = (_uvUvp.y > 0.644999981);
bool s1440 = (_uvRest.z > 0.0);
if (s1440)
{
(s1440 = (!s1257));
}
bool s1258 = s1440;
float s1259 = ((((s1255 - 0.209999993) * 0.694999993) - ((s1256 - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s1441 = {0};
if (s1257)
{
(s1441 = (0.075000003 - s1259));
}
else
{
(s1441 = -1.0);
}
float s125a = s1441;
float s1442 = {0};
if (s1257)
{
(s1442 = abs((s1259 - 0.204999998)));
}
else
{
(s1442 = abs((s1256 - 1.27499998)));
}
float s125b = s1442;
float s125c = max(fwidth(s125a), 0.000300000014);
float s125d = max(fwidth(s125b), 0.000300000014);
(s1139 = lerp(s1139, (s120b.xyz * (0.899999976 + (0.159999996 * f_onde((s113c * 0.0350000001))))), smoothstep((-s125c), s125c, s125a)));
bool s1443 = (!s1257);
if (s1443)
{
(s1443 = (s1256 < 1.24000001));
}
if (s1443)
{
float s125e = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s1139 = lerp(s1139, s120b.xyz, (smoothstep(s125c, (-s125c), s125e) * step(0.100000001, s1255))));
}
(s1139 = lerp(s1139, s1254, smoothstep((0.00319999992 + s125c), (0.00319999992 - s125c), abs(s125a))));
(sca1 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s125a))) * s113b));
(s1139 = lerp(s1139, s1254, smoothstep((0.0199999996 + s125d), (0.0199999996 - s125d), s125b)));
float s125f = smoothstep((0.00499999989 + s125d), (0.00499999989 - s125d), abs((s125b - 0.0274999999)));
(s1139 = lerp(s1139, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s113c.x + s113c.y) * 0.5)))))), s125f));
(sc9c = lerp(sc9c, 0.340000004, s125f));
(sc9b *= (1.0 - s125f));
(sc9f *= (1.0 - s125f));
float s1260 = abs((s125b - 0.0170000009));
float s1261 = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s125d), s1260));
float s1262 = (1.0 - smoothstep(0.000699999975, 0.00300000003, s125d));
float s1263 = ((s1261 * s1262) * step(0.370000005, frac((s113c.x / 3.79999995))));
(sca1 += (((0.000520000001 * s1263) - (0.000300000014 * s1261)) * s113b));
(s1139 = ((s1139 * (1.0 - ((0.319999993 * s1261) * s1262))) + (s1263 * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s1258)
{
float2 s1264 = vec2_ctor((s1255 - 0.112000003), (s1256 - 1.21200001));
float2 s1265 = (abs(s1264) - float2(0.0460000001, 0.0209999997));
float2 s1266 = (abs(vec2_ctor((s1255 - 0.118000001), (s1256 - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s1267 = min(abs(max(s1265.x, s1265.y)), abs(max(s1266.x, s1266.y)));
float s1268 = min(max(s1265.x, s1265.y), max(s1266.x, s1266.y));
(s1139 *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s1267))));
(sca1 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s1268)) * s113b));
(s1139 = lerp(s1139, ((s1139 * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s1268 + 0.00449999981))) * step(0.400000006, frac(((s113c.x + s113c.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max(fwidth(s113c.x), fwidth(s113c.y)))))));
float2 s1269 = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s126a = max(abs(s1269.x), abs(s1269.y));
float s126b = max(fwidth(s1269.x), fwidth(s1269.y));
if ((s126a < 1.10000002))
{
int s126c = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s126d = (s120b.xyz * 0.600000024);
float s126e = (((s1269.y - 0.620000005) + (abs(s1269.x) * 0.419999987)) / -0.340000004);
float s126f = (((step(0.0, s126e) * step(s126e, float_ctor_int(s126c))) * step(abs(s1269.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s126e) - 0.419999987))));
(s126d = lerp(s126d, float3(0.74000001, 0.75, 0.769999981), s126f));
(s126d = lerp(s126d, s1254, smoothstep((0.860000014 - s126b), 0.860000014, s126a)));
(s1139 = lerp(s1139, s126d, smoothstep((1.0 + s126b), (1.0 - s126b), s126a)));
(sca1 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s126a)) * s113b));
}
}
bool s1444 = s1257;
if (s1444)
{
(s1444 = ((((s1255 - 0.209999993) * 0.703000009) + ((s1256 - 1.42799997) * 0.694999993)) > 0.0));
}
if (s1444)
{
float2 s1270 = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s1259)), float2(0.0, -0.129999995), 0.519999981);
float s1271 = smoothstep(0.25, 0.75, s1270.x);
(s1139 = lerp(s1139, float3(0.779999971, 0.790000021, 0.800000012), s1271));
(s1139 = lerp(s1139, s1254, (smoothstep(0.25, 0.75, s1270.y) * (1.0 - s1271))));
}
}
else
{
bool s1445 = (s1135 == 3);
if (s1445)
{
(s1445 = (_uvCav < 1.01999998));
}
if (s1445)
{
float s1272 = abs((_uvRest.z + 0.0120000001));
float s1273 = max(fwidth(s1272), 0.000300000014);
float s1274 = (smoothstep(0.0219999999, 0.0, (abs((s1256 - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s1139 = lerp(s1139, (s120b.xyz * 0.800000012), (s1274 * 0.800000012)));
(s1139 = lerp(s1139, s1254, (smoothstep((0.0209999997 + s1273), (0.0209999997 - s1273), s1272) * step(0.129999995, s1255))));
}
}
bool s1447 = (s1135 == 0);
if ((!s1447))
{
(s1447 = (s1135 == 3));
}
bool s1446 = s1447;
if (s1446)
{
(s1446 = (_uvCav < 1.01999998));
}
if (s1446)
{
f_divisaGente_int(s1139, s1135, max(fwidth(s113c.x), fwidth(s113c.y)), s113b);
}
}
if ((abs((sd32.x - 4.4000001)) < 20.0))
{
f_cuciVera(s1139, sd32.x, sd32.y, sd32.z, sd32.w);
}
bool s144a = (s1135 == 0);
if ((!s144a))
{
(s144a = (s1135 == 1));
}
bool s1449 = s144a;
if ((!s1449))
{
(s1449 = (s1135 == 3));
}
bool s1448 = s1449;
if (s1448)
{
bool s144c = (s1136 == 0);
if ((!s144c))
{
(s144c = (s1136 == 15));
}
bool s144b = s144c;
if ((!s144b))
{
(s144b = (s1136 == 19));
}
(s1448 = s144b);
}
if (s1448)
{
int4 s1275 = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s1275.x > 0))
{
int s1276 = (s1275.x - 1);
float2 s1277 = {0.0, 0.0};
float s1278 = step(0.0, _uvRest.z);
float s1279 = abs(_uvRest.x);
if ((s1136 != 19))
{
if ((s1135 < 3))
{
float2 s144d = {0, 0};
if ((s1279 > 0.234999999))
{
(s144d = float2(0.0, 0.0));
}
else
{
float2 s144e = {0, 0};
if ((s1278 > 0.5))
{
float s144f = {0};
if ((s1136 == 15))
{
(s144f = 1.37600005);
}
else
{
(s144f = 1.35099995);
}
(s144e = f_scritta_int(s1276, _uvRest.xy, vec2_ctor(0.0790000036, s144f), 0.115999997));
}
else
{
float2 s1450 = {0, 0};
if ((s1275.y > 0))
{
float2 s1451 = {0, 0};
if ((s1275.y > 2))
{
(s1451 = float2(0.0, 1.36000001));
}
else
{
float2 s1452 = {0, 0};
if ((s1275.y > 1))
{
(s1452 = float2(0.0, 1.20500004));
}
else
{
(s1452 = float2(0.0, 1.41499996));
}
(s1451 = s1452);
}
float s1453 = {0};
if ((s1275.y > 2))
{
(s1453 = 0.400000006);
}
else
{
(s1453 = 0.239999995);
}
(s1450 = f_scritta_int(s1276, vec2_ctor((-_uvRest.x), _uvRest.y), s1451, s1453));
}
else
{
(s1450 = float2(0.0, 0.0));
}
(s144e = s1450);
}
(s144d = s144e);
}
(s1277 = s144d);
}
else
{
if ((s1278 > 0.5))
{
(s1277 = f_scritta_int(s1276, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s1135 == 0))
{
float2 s1454 = {0, 0};
if ((s1279 > 0.234999999))
{
(s1454 = float2(0.0, 0.0));
}
else
{
float2 s1455 = {0, 0};
if ((s1278 > 0.5))
{
(s1455 = f_scritta_int(s1276, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s1455 = f_scritta_int(s1276, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s1454 = s1455);
}
(s1277 = s1454);
}
}
float s1456 = {0};
if ((s1135 < 2))
{
(s1456 = smoothstep(0.400000006, 0.600000024, s1206.x));
}
else
{
(s1456 = 0.0);
}
float s127a = dot(lerp(s1207.xyz, s120b.xyz, s1456), float3(0.300000012, 0.550000012, 0.150000006));
float3 s1457 = {0, 0, 0};
bool s1458 = (s1136 == 19);
if ((!s1458))
{
(s1458 = (s127a < 0.219999999));
}
if (s1458)
{
(s1457 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s1457 = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s127b = s1457;
float s127c = smoothstep(0.25, 0.75, s1277.x);
(s1139 = lerp(s1139, s127b, s127c));
float3 s1459 = {0, 0, 0};
if ((s1136 == 19))
{
(s1459 = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s1459 = s127b);
}
(s1139 = lerp(s1139, s1459, (smoothstep(0.25, 0.75, s1277.y) * (1.0 - s127c))));
(sc9c = lerp(sc9c, 0.419999987, s127c));
(sc9b *= (1.0 - (0.649999976 * s127c)));
(sca1 += ((s127c * 0.000300000014) * s113b));
}
}
if (s1140)
{
float s127d = clamp(_uvCav, 0.0, 1.0);
float s127e = clamp((-_uvCav), 0.0, 1.0);
float s127f = dot(s1139, float3(0.300000012, 0.550000012, 0.150000006));
(s1139 = lerp(s1139, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s127f), s1139, 1.03999996)) * 0.699999988), (s127d * 0.75)));
(s1139 = lerp(s1139, ((lerp(vec3_ctor(s127f), s1139, 0.860000014) * 1.13) + 0.00600000005), (s127e * 0.699999988)));
(sc9e *= (1.0 - (0.449999988 * s127d)));
bool s145a = (s1135 == 0);
if ((!s145a))
{
(s145a = (s1135 == 3));
}
if (s145a)
{
float2 s145b = {0, 0};
if ((s1135 == 0))
{
(s145b = float2(57.0, 1222.0));
}
else
{
(s145b = float2(52.0, -99.0));
}
float2 s1280 = s145b;
float s1281 = min(min(abs((s113c.y - s1280.x)), abs(((s113c.y - s1280.x) - 5.0))), min(abs((s113c.y - s1280.y)), abs(((s113c.y - s1280.y) + 5.0))));
float s1282 = max(fwidth(s113c.y), 0.00100000005);
float s1283 = ((smoothstep((0.75 + (s1282 * 0.5)), 0.349999994, s1281) * step(0.360000014, frac((s113c.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s1282, fwidth(s113c.x)))));
(s1139 = lerp(s1139, ((s1139 * 1.5) + 0.0199999996), (s1283 * 0.800000012)));
(sca1 -= ((smoothstep(2.4000001, 0.400000006, s1281) * 0.000349999988) * s113b));
}
if ((_uvCav > 1.04999995))
{
(s1139 = lerp(s1139, ((lerp(vec3_ctor(s127f), s1139, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(sc9c = 0.699999988);
}
}
(s120a = true);
}
}
}
}
}
}
}
bool s145d = (s1135 == 13);
if (s145d)
{
(s145d = (_uvChi.x > 24.5));
}
bool s145c = s145d;
if (s145c)
{
(s145c = (_uvChi.x < 28.5));
}
bool s1284 = s145c;
bool s145e = (s1136 != 5);
if (s145e)
{
bool s1460 = s1138;
if (s1460)
{
(s1460 = (s1135 < 6));
}
bool s145f = s1460;
if ((!s145f))
{
bool s1462 = s1284;
if (s1462)
{
(s1462 = (sc9d < 0.100000001));
}
bool s1461 = s1462;
if (s1461)
{
(s1461 = (s1136 != 20));
}
(s145f = s1461);
}
(s145e = s145f);
}
if (s145e)
{
float s1285 = (1.0 - smoothstep(20.0, 38.0, s113a));
if ((s1285 > 0.00999999978))
{
int s1463 = {0};
if (s1284)
{
(s1463 = 3);
}
else
{
(s1463 = s1135);
}
float s1464 = {0};
if (s1284)
{
(s1464 = 1.0);
}
else
{
float s1465 = {0};
if ((s1136 == 15))
{
(s1465 = 1.79999995);
}
else
{
float s1466 = {0};
if ((s1135 == 2))
{
(s1466 = 1.39999998);
}
else
{
(s1466 = 1.0);
}
(s1465 = s1466);
}
(s1464 = s1465);
}
float s1286 = f_viva_int(s1463, s1464);
(sca1 += (s1286 * s1285));
float s1467 = {0};
if (s1284)
{
(s1467 = clamp((((-s1286) * s1285) * 170.0), 0.0, 1.0));
}
else
{
(s1467 = (clamp(((-s1286) * 170.0), 0.0, 1.0) * s1285));
}
float s1287 = s1467;
(s1139 *= (1.0 - (0.300000012 * s1287)));
(sc9e *= (1.0 - (0.400000006 * s1287)));
}
}
bool s1469 = s1138;
if (s1469)
{
(s1469 = (s1135 < 6));
}
bool s1468 = s1469;
if (s1468)
{
(s1468 = (s1135 != 2));
}
if (s1468)
{
float s1288 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s1139 = lerp(s1139, ((s1139 * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s1288 * (0.349999994 + (0.400000006 * f_onde((s113c * 0.0299999993)))))));
}
bool s146f = (_uvChi.x > 14.5);
if (s146f)
{
(s146f = (_uvChi.x < 29.5));
}
bool s146e = s146f;
if ((!s146e))
{
bool s1470 = (_uvChi.x > 44.5);
if (s1470)
{
(s1470 = (_uvChi.x < 49.5));
}
(s146e = s1470);
}
bool s146d = s146e;
if (s146d)
{
(s146d = (sc9d < 0.100000001));
}
bool s146c = s146d;
if (s146c)
{
bool s1472 = (s1135 < 6);
if ((!s1472))
{
(s1472 = (s1135 == 13));
}
bool s1471 = s1472;
if ((!s1471))
{
(s1471 = (s1135 == 7));
}
(s146c = s1471);
}
bool s146b = s146c;
if (s146b)
{
(s146b = (s1136 != 5));
}
bool s146a = s146b;
if (s146a)
{
(s146a = (s1136 != 20));
}
if (s146a)
{
bool s1289 = ((s1135 == 3) || s1284);
float s128a = (1.0 - smoothstep(20.0, 38.0, s113a));
bool s1473 = s1289;
if (s1473)
{
(s1473 = (!s1140));
}
if (s1473)
{
float s128b = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s128c = vec2_ctor(((0.0879999995 + (0.0289999992 * s128b)) - abs(_uvRest.x)), _uvRest.z);
float s128d = (0.238999993 + (0.0670000017 * clamp((((s128c.x / (length(s128c) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s128e = max(fwidth(_uvRest.y), 0.00079999998);
(s1139 = lerp(s1139, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s128d + s128e), (s128d - s128e), _uvRest.y) * smoothstep((0.152999997 - s128e), (0.152999997 + s128e), _uvRest.y))));
}
bool s1474 = (s128a > 0.00999999978);
if (s1474)
{
bool s1475 = s1289;
if ((!s1475))
{
bool s1477 = (s1135 < 2);
if (s1477)
{
(s1477 = (s1136 == 0));
}
bool s1476 = s1477;
if (s1476)
{
(s1476 = (!s1140));
}
(s1475 = s1476);
}
(s1474 = s1475);
}
if (s1474)
{
float s1478 = {0};
if (s1289)
{
float s1479 = {0};
if (s1140)
{
(s1479 = 0.159999996);
}
else
{
float s147a = {0};
if ((s1135 == 13))
{
(s147a = 0.75);
}
else
{
(s147a = 1.0);
}
(s1479 = s147a);
}
(s1478 = (f_cadeCalzone(_uvRest) * s1479));
}
else
{
(s1478 = f_cadeGiacca(_uvRest));
}
float s128f = (s1478 * s128a);
float s1290 = clamp(((-s128f) * 200.0), 0.0, 1.0);
(sca1 += s128f);
(s1139 *= ((1.0 - (0.340000004 * s1290)) + (0.100000001 * clamp((s128f * 300.0), 0.0, 1.0))));
(sc9e *= (1.0 - (0.349999994 * s1290)));
}
bool s147b = s1140;
if (s147b)
{
(s147b = (_uvCav < 1.01999998));
}
if (s147b)
{
float s1291 = max(s1139.x, max(s1139.y, s1139.z));
float s1292 = (1.0 - smoothstep(0.0399999991, 0.25999999, s1291));
(s1139 = ((s1139 * (1.0 + ((0.899999976 * s1292) * max(0.0, (-_uvCav))))) + ((s1292 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(sc9f = lerp(sc9f, max(sc9f, 0.550000012), s1292));
}
if (s113e)
{
f_elastico(s1139);
}
(s1139 = f_telaVera(s1139));
}
bool s147c = (s1136 >= 7);
if (s147c)
{
(s147c = (s1136 <= 9));
}
if (s147c)
{
(s1139 = lerp(s1139, vec3_ctor(dot(s1139, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s147e = (_uvBianca > 0.00999999978);
if (s147e)
{
bool s147f = (s1136 >= 7);
if (s147f)
{
(s147f = (s1136 <= 9));
}
(s147e = (!s147f));
}
bool s147d = s147e;
if (s147d)
{
bool s1480 = (_uvCopre.x > 0.5);
if (s1480)
{
bool s1481 = (s1136 == 20);
if ((!s1481))
{
(s1481 = (s1136 == 6));
}
(s1480 = s1481);
}
(s147d = (!s1480));
}
if (s147d)
{
float3 s1293 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1294 = dot(normalize(_uvNormal), s1293);
float s1295 = smoothstep(0.119999997, 0.879999995, s1294);
float s1296 = (1.0 - smoothstep(10.0, 34.0, s113a));
float3 s1482 = {0, 0, 0};
bool s1483 = (_uvChi.x > 44.5);
if (s1483)
{
(s1483 = (_uvChi.x < 49.5));
}
if (s1483)
{
(s1482 = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s1482 = _uvRest);
}
float3 s1297 = s1482;
float s1298 = f_grumi(((s1297 * 30.0) + (_uvChi.y * 7.0)));
float s1299 = f_grumi(((s1297 * 85.0) + 3.0));
float s1484 = {0};
if ((s1296 > 0.00999999978))
{
(s1484 = f_grumi((s1297 * 420.0)));
}
else
{
(s1484 = 0.5);
}
float s129a = s1484;
float s129b = ((((_uvBianca * 1.54999995) * s1295) - 0.159999996) - (0.800000012 * ((s1298 * 0.579999983) + (s1299 * 0.419999987))));
float s129c = smoothstep(-0.0120000001, 0.0850000009, s129b);
float s1485 = {0};
if ((s1296 < 0.00999999978))
{
(s1485 = 0.0);
}
else
{
(s1485 = ((max(f_fiocco(((s1297 * 95.0) + (s1299 * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s1294))), (0.800000012 * f_fiocco(((s1297 * 170.0) + s1298), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s1294))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s1296));
}
float s129d = s1485;
(s129c = max(s129c, (s129d * 0.899999976)));
if ((s1136 == 20))
{
(s129c *= 0.75);
}
(s1139 = lerp(s1139, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s129a))), (s129c * 0.970000029)));
(sca1 = lerp(sca1, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s129b)) + ((0.00109999999 * s1299) * step(0.0, s129b))) + (s129d * 0.000899999985)) + (s129a * 0.000250000012)) * s1296), s129c));
(sca0 = lerp(sca0, float3(0.5, 0.5, 1.0), s129c));
(sc9c = lerp(sc9c, 0.860000014, s129c));
(sc9e = lerp(sc9e, 1.0, s129c));
(sc9f *= (1.0 - s129c));
(sc9d *= (1.0 - s129c));
}
(s1139 *= lerp(1.0, sc9e, 0.349999994));
(s1131.xyz = s1139);
(s1131.w = s1038);
float s129e = clamp(sc9c, 0.0500000007, 1.0);
float s129f = sc9d;
float s1486 = {0};
if (gl_FrontFacing)
{
(s1486 = 1.0);
}
else
{
(s1486 = -1.0);
}
float s12a0 = s1486;
float3 s12a1 = normalize(_uvNormal);
(s12a1 *= s12a0);
float3 s12a2 = s12a1;
{
float2 s12a3 = ((sca0.xy * 2.0) - 1.0);
float3x3 s12a4 = f_getTangentFrame((-_uvViewPosition), s12a1, _uvUvp);
(s12a1 = normalize(mul(transpose(s12a4), vec3_ctor((s12a3 * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s113a))), sqrt(max(0.0500000007, (1.0 - dot(s12a3, s12a3))))))));
if ((s1136 == 20))
{
if ((!gl_FrontFacing))
{
(s12a1 = (-s12a1));
}
(s12a1 = normalize((s12a1 + (((s12a4[0] * s1035.x) * 0.899999976) * s1035.z))));
float3 s12a5 = s12a4[1];
float s12a6 = (s1035.y * 0.180000007);
(s1035 = normalize(((s12a5 + (s12a1 * s12a6)) + 9.99999975e-06)));
}
if ((sca1 != 0.0))
{
float3 s12a7 = ddx((-_uvViewPosition));
float3 s12a8 = ddy((-_uvViewPosition));
float3 s12a9 = cross(s12a8, s12a1);
float3 s12aa = cross(s12a1, s12a7);
float s12ab = dot(s12a7, s12a9);
float3 s12ac = (sign(s12ab) * ((ddx(sca1) * s12a9) + (ddy(sca1) * s12aa)));
(s12a1 = normalize(((abs(s12ab) * s12a1) + (clamp(s12ac, (-abs(s12ab)), abs(s12ab)) * 1.0))));
}
}
(s1133 += ((((s1131.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s12a1, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
_sPhysicalMaterial_0 s12ad = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s12ad._udiffuseColor = s1131.xyz);
(s12ad._udiffuseContribution = (s1131.xyz * (1.0 - s129f)));
(s12ad._umetalness = s129f);
float3 s12ae = max(abs(ddx(s12a2)), abs(ddy(s12a2)));
float s12af = max(max(s12ae.x, s12ae.y), s12ae.z);
(s12ad._uroughness = max(s129e, 0.0450000018));
(s12ad._uroughness += s12af);
(s12ad._uroughness = min(s12ad._uroughness, 1.0));
(s12ad._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s12ad._uspecularColorBlended = lerp(s12ad._uspecularColor, s1131.xyz, s129f));
(s12ad._uspecularF90 = 1.0);
float3 s12b0 = (-_uvViewPosition);
float3 s12b1 = s12a1;
float3 s1487 = {0, 0, 0};
if (_uisOrthographic)
{
(s1487 = float3(0.0, 0.0, 1.0));
}
else
{
(s1487 = normalize(_uvViewPosition));
}
float3 s12b2 = s1487;
float3 s12b3 = {0.0, 0.0, 0.0};
float s12b4 = clamp(dot(s12b1, s12b2), 0.0, 1.0);
(s12ad._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s12ad._uroughness, s12b4), 0.0).xy);
float s12b5 = (s12ad._udfg.x + s12ad._udfg.y);
(s12ad._umultiScatteringCompensation = (1.0 + (s12ad._uspecularColorBlended * ((1.0 / s12b5) - 1.0))));
_sIncidentLight_0 s12b6 = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s12b7 = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s12b8 = {0, 0, 0, 0, 0, 0};
(s12b7 = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s12b7, s12b6);
(s12b8 = _udirectionalLightShadows[0]);
float s1488 = {0};
if ((s12b6._uvisible && _ureceiveShadow))
{
(s1488 = f_getShadow_float4(_udirectionalShadowMap[0], s12b8._ushadowMapSize, s12b8._ushadowIntensity, s12b8._ushadowBias, s12b8._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
else
{
(s1488 = 1.0);
}
(s12b6._ucolor *= s1488);
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s12b6, s12b0, s12b1, s12b2, s12b3, s12ad, s1132);
float3 s12b9 = f_getAmbientLightIrradiance(_uambientLightColor);
(s12b9 += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s12b1));
float3 s12ba = s12b1;
float3 s12bb = f_getIndirectLightRadiance(reflect((-s12b2), s12ba), s12ba, s12ad._uroughness);
float3 s12bc = {0.0, 0.0, 0.0};
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s12b9, s12b0, s12b1, s12b2, s12b3, s12ad, s1132);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s12bb, s12bc, s12b0, s12b1, s12b2, s12b3, s12ad, s1132);
f_luceStoffa__sReflectedLight_0(s1132, s12a1, _uvViewPosition, sc9b, s129e, sc9f);
(s1132._uindirectDiffuse *= sc9e);
(s1132._uindirectSpecular *= (sc9e * sc9e));
bool s148b = (s1136 == 8);
if (s148b)
{
(s148b = (_uvUvp.x > 0.200000003));
}
bool s148a = s148b;
if (s148a)
{
(s148a = (_uvUvp.y > 0.870000005));
}
bool s1489 = s148a;
if (s1489)
{
(s1489 = (s113a < 5.0));
}
if (s1489)
{
float3 s12bd = normalize(_uvViewPosition);
float s12be = dot(s12a1, normalize((s12bd + float3(-0.360000014, 0.340000004, 0.819999993))));
float s12bf = dot(s12a1, normalize((s12bd + float3(0.180000007, -0.349999994, 0.910000026))));
float s12c0 = ((1.0 - smoothstep(1.79999995, 5.0, s113a)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s12c1 = clamp((dot((s1132._uindirectDiffuse + s1132._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s1131.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s1132._uindirectSpecular += ((s12c0 * s12c1) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s12be)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s12bf)))));
}
bool s148c = (s1136 == 20);
if (s148c)
{
(s148c = (s1037 > 0.0));
}
if (s148c)
{
float3 s12c2 = normalize(_uvViewPosition);
float3 s12c3 = normalize((_udirectionalLights[0]._udirection + s12c2));
float s12c4 = clamp((dot(s1132._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s1131.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s12c5 = dot(s1035, s12c3);
float s12c6 = dot(normalize((s1035 - (s12a1 * 0.159999996))), s12c3);
(s1132._udirectSpecular *= 0.349999994);
(s1132._udirectSpecular += (((_udirectionalLights[0]._ucolor * s1037) * s12c4) * ((0.0399999991 * pow(max(0.0, (1.0 - (s12c5 * s12c5))), 46.0)) + (((s1131.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s12c6 * s12c6))), 12.0)))));
float3 s12c7 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12c8 = dot(s1035, normalize((s12c7 + s12c2)));
float s14a7 = max(0.0, (1.0 - (s12c8 * s12c8)));
(s1132._uindirectSpecular += (((((s1037 * sc9e) * s1132._uindirectDiffuse) / (s1131.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s14a7 * s14a7) * s14a7) * s14a7) * s14a7) * s14a7) * s14a7) * s14a7) * s14a7)));
}
{
float3 s12c9 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12ca = max(0.0, dot(_udirectionalLights[0]._udirection, s12c9));
float s12cb = (0.5 - (0.5 * dot(s12a1, s12c9)));
bool s148d = (s1136 >= 7);
if (s148d)
{
(s148d = (s1136 <= 9));
}
bool s12cc = s148d;
float s148e = {0};
if (s12cc)
{
(s148e = 0.949999988);
}
else
{
(s148e = 0.25999999);
}
(s1132._uindirectDiffuse += (((((((s1131.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s12ca) * s12cb) * s148e) * lerp(1.0, sc9e, 0.600000024)));
if ((sca2 > 0.00999999978))
{
(s1132._udirectDiffuse *= (1.0 - (0.400000006 * sca2)));
(s1132._uindirectDiffuse = (lerp(s1132._uindirectDiffuse, (vec3_ctor(dot(s1132._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * sca2)) + (((((s1131.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * sca2) * max(0.0, s12ca))));
}
if (s12cc)
{
float s12cd = dot(s12a1, _udirectionalLights[0]._udirection);
float s148f = {0};
if ((s1136 == 7))
{
(s148f = 1.0);
}
else
{
float s1490 = {0};
if ((s1136 == 8))
{
(s1490 = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s1490 = f_versoPolso());
}
(s148f = s1490);
}
(s1132._udirectDiffuse += ((((((s1131.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s148f)) * smoothstep(-0.319999993, 0.0199999996, s12cd)) * smoothstep(0.550000012, 0.0799999982, s12cd)) * sc9e));
}
}
{
float s14a8 = (1.0 - clamp(dot(s12a1, normalize(_uvViewPosition)), 0.0, 1.0));
float s12ce = ((s14a8 * s14a8) * s14a8);
(s1132._uindirectDiffuse *= (1.0 + ((((1.0 - sc9b) * sc9f) * s12ce) * 1.60000002)));
bool s1491 = (s1136 >= 7);
if (s1491)
{
(s1491 = (s1136 <= 9));
}
if (s1491)
{
float s1492 = {0};
if ((s1136 == 7))
{
(s1492 = 0.800000012);
}
else
{
float s1493 = {0};
if ((s1136 == 9))
{
(s1493 = lerp(2.0, 0.800000012, f_versoPolso()));
}
else
{
(s1493 = 2.0);
}
(s1492 = s1493);
}
(s1132._udirectDiffuse += (((s1131.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s12ce) * s1492));
}
}
{
float s12cf = (f_grezza(60.0).x * sc9e);
if ((s12cf > 0.0))
{
float s12d0 = dot(s12a1, normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz));
(s1132._uindirectDiffuse += (((s1131.xyz * float3(1.0, 0.930000007, 0.800000012)) * s12cf) * ((0.100000001 + (0.419999987 * clamp((0.349999994 + (0.649999976 * s12d0)), 0.0, 1.0))) + (0.100000001 * (1.0 - abs(s12d0))))));
}
}
float3 s12d1 = (s1132._udirectDiffuse + s1132._uindirectDiffuse);
float3 s12d2 = (s1132._udirectSpecular + s1132._uindirectSpecular);
float3 s12d3 = ((s12d1 + s12d2) + s1133);
(out_pc_fragColor = vec4_ctor(s12d3, s1131.w));
(out_pc_fragColor.xyz = f_toneMapping(out_pc_fragColor.xyz));
(out_pc_fragColor = f_linearToOutputTexel_float4(out_pc_fragColor));
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
