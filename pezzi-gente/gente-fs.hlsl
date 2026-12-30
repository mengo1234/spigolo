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
static float3 s102e = {0, 0, 0};
static float s102f = {0.0};
static float s1030 = {0};
static float s1031 = {1.0};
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
bool s12d1 = (sc34 < 0.0599999987);
if ((!s12d1))
{
(s12d1 = (abs(sc38) > (sc35 * 3.20000005)));
}
if (s12d1)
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
float s12d2 = {0};
if ((sc4a.x < 0.0))
{
(s12d2 = -1.0);
}
else
{
(s12d2 = 1.0);
}
float sc4e = s12d2;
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
bool s12d3 = (sc7b.y > 0.819999993);
if ((!s12d3))
{
(s12d3 = (sc7b.y < 0.129999995));
}
if (s12d3)
{
return 0.0;
}
float s12d4 = {0};
if ((sc7b.x < 0.0))
{
(s12d4 = -1.0);
}
else
{
(s12d4 = 1.0);
}
float sc7e = s12d4;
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
bool s12d5 = (sc80 > 0.00999999978);
if (s12d5)
{
(s12d5 = (abs(sc7f) < 0.150000006));
}
if (s12d5)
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
float s12d6 = {0};
if ((sca4 && sca5))
{
(s12d6 = 3.58585858);
}
else
{
(s12d6 = 3.5999999);
}
return s12d6;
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
bool s12d7 = scc4;
if ((!s12d7))
{
bool s12d8 = scc2;
if (s12d8)
{
(s12d8 = (!scc5));
}
(s12d7 = s12d8);
}
bool scc6 = s12d7;
float s12d9 = {0};
if (scc5)
{
(s12d9 = 200.0);
}
else
{
(s12d9 = 0.0);
}
(scc1 -= s12d9);
float s12da = {0};
if (scc4)
{
(s12da = 120.0);
}
else
{
float s12db = {0};
if (scc3)
{
(s12db = 154.0);
}
else
{
float s12dc = {0};
if (scc2)
{
float s12dd = {0};
if (scc5)
{
(s12dd = 87.0);
}
else
{
(s12dd = 40.0);
}
(s12dc = s12dd);
}
else
{
float s12de = {0};
if (scc5)
{
(s12de = 44.0);
}
else
{
(s12de = 130.0);
}
(s12dc = s12de);
}
(s12db = s12dc);
}
(s12da = s12db);
}
float scc7 = s12da;
float s12df = {0};
if (scc4)
{
(s12df = 540.0);
}
else
{
float s12e0 = {0};
if (scc3)
{
(s12e0 = 180.0);
}
else
{
float s12e1 = {0};
if (scc2)
{
float s12e2 = {0};
if (scc5)
{
(s12e2 = 28.0);
}
else
{
(s12e2 = 355.0);
}
(s12e1 = s12e2);
}
else
{
float s12e3 = {0};
if ((scbf == 3.0))
{
(s12e3 = 19.0);
}
else
{
(s12e3 = 116.0);
}
(s12e1 = s12e3);
}
(s12e0 = s12e1);
}
(s12df = s12e0);
}
float scc8 = s12df;
float scc9 = (scc0 * scc8);
float s12e4 = {0};
if (scc6)
{
(s12e4 = 999.0);
}
else
{
(s12e4 = min(scc9, (scc8 - scc9)));
}
float scca = s12e4;
float sccb = min(scc1, (scc7 - scc1));
float sccc = min(scca, sccb);
float2 sccd = max(float2(0.0799999982, 0.0799999982), fwidth(vec2_ctor(scc9, scc1)));
bool scce = (scca < sccb);
float3 s12e5 = {0, 0, 0};
if (scc2)
{
(s12e5 = scba);
}
else
{
(s12e5 = scb9);
}
float3 sccf = s12e5;
if (scc4)
{
(sccf = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), scb9, 0.119999997));
}
if (scc3)
{
(sccf = ((scb9 * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s12e6 = {0};
if ((scbf == 3.0))
{
(s12e6 = 2.5999999);
}
else
{
(s12e6 = 4.0);
}
float scd0 = abs((sccc - s12e6));
if (scc3)
{
(scd0 = min(scd0, abs((sccc - 8.0))));
float scd1 = min(abs((scc1 - 46.0)), abs((scc1 - 108.0)));
bool s12e7 = (scd1 < scd0);
if (s12e7)
{
(s12e7 = (scca > 8.0));
}
if (s12e7)
{
(scd0 = scd1);
(scce = false);
}
}
float s12e8 = {0};
if (scce)
{
(s12e8 = sccd.x);
}
else
{
(s12e8 = sccd.y);
}
float scd2 = s12e8;
float s12e9 = {0};
if (scce)
{
(s12e9 = sccd.y);
}
else
{
(s12e9 = sccd.x);
}
float scd3 = s12e9;
float s12ea = {0};
if (scce)
{
(s12ea = scc1);
}
else
{
(s12ea = scc9);
}
float scd4 = s12ea;
float3 scd5 = f_puntoTuta(scd0, scd4, f_passoTuta(scc2, scc6), scd2, scd3);
float scd6 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scd2 * 0.5)), scd0)) * (1.0 - smoothstep(1.45000005, 4.0, scd2)));
float scd7 = (1.0 - smoothstep(0.0, 2.79999995, sccc));
(sccf *= (((1.0 - (0.209999993 * scd6)) - (0.170000002 * scd7)) - (0.230000004 * scd5.z)));
float scd8 = (1.0 - smoothstep(0.200000003, 1.60000002, abs((sccc - 1.60000002))));
float s12eb = {0};
if (scc2)
{
(s12eb = 0.75999999);
}
else
{
(s12eb = 0.239999995);
}
(sccf = lerp(sccf, lerp(sccf, scbb, 0.189999998), (scd8 * s12eb)));
float3 scd9 = min(float3(0.779999971, 0.779999971, 0.779999971), ((sccf * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(sccf = lerp(sccf, scd9, scd5.x));
(scbc += ((((0.000260000001 * scd8) - (0.000180000003 * scd6)) + (0.00033000001 * scd5.y)) - (0.000119999997 * scd5.z)));
float s12ec = {0};
if (scc2)
{
(s12ec = 0.270000011);
}
else
{
(s12ec = 0.449999988);
}
float s12ed = {0};
if (scc2)
{
(s12ed = 0.0);
}
else
{
float s12ee = {0};
if (scc4)
{
(s12ee = 0.25);
}
else
{
(s12ee = 0.140000001);
}
(s12ed = s12ee);
}
float scda = ((scc1 * s12ec) + (scc9 * s12ed));
float scdb = f_intreccioTuta(scda, fwidth(scda));
float scdc = (f_intreccioTuta(scc9, sccd.x) * (1.0 - scd5.x));
float s12ef = {0};
if ((scc4 || scc2))
{
(s12ef = 0.129999995);
}
else
{
(s12ef = 0.0549999997);
}
(sccf *= ((1.0 + (scdb * s12ef)) + (0.0480000004 * scdc)));
float s12f0 = {0};
if (scc2)
{
(s12f0 = 0.00026999999);
}
else
{
(s12f0 = 9.00000014e-05);
}
(scbc += ((scdb * s12f0) + (3.50000009e-05 * scdc)));
float s12f1 = {0};
if (scc2)
{
(s12f1 = 0.910000026);
}
else
{
float s12f2 = {0};
if (scc4)
{
(s12f2 = 0.670000017);
}
else
{
float s12f3 = {0};
if (scc3)
{
(s12f3 = 0.850000024);
}
else
{
(s12f3 = 0.810000002);
}
(s12f2 = s12f3);
}
(s12f1 = s12f2);
}
(scbd = (((s12f1 - (0.0850000009 * scd5.y)) + (0.0350000001 * scdb)) + (0.0179999992 * scdc)));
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
float3 s12f4 = {0, 0, 0};
if ((scde > 1.38300002))
{
(s12f4 = sce1);
}
else
{
float3 s12f5 = {0, 0, 0};
if ((scde > 1.35300004))
{
(s12f5 = sce2);
}
else
{
(s12f5 = sce0);
}
(s12f4 = s12f5);
}
return s12f4;
}
if ((scdf == 2))
{
float3 s12f6 = {0, 0, 0};
if ((scde > 1.30400002))
{
(s12f6 = sce2);
}
else
{
float3 s12f7 = {0, 0, 0};
if ((scde > 1.17799997))
{
(s12f7 = sce1);
}
else
{
(s12f7 = sce0);
}
(s12f6 = s12f7);
}
return s12f6;
}
if ((scdf == 3))
{
float3 s12f8 = {0, 0, 0};
if ((scde > 1.38300002))
{
(s12f8 = sce1);
}
else
{
(s12f8 = sce0);
}
return s12f8;
}
if ((scdf == 4))
{
float3 s12f9 = {0, 0, 0};
if ((scde > 1.30400002))
{
(s12f9 = sce0);
}
else
{
(s12f9 = sce1);
}
return s12f9;
}
if ((scdf == 5))
{
float3 s12fa = {0, 0, 0};
if ((scde > 1.30400002))
{
(s12fa = sce0);
}
else
{
float3 s12fb = {0, 0, 0};
if ((scde > 1.17799997))
{
(s12fb = sce2);
}
else
{
(s12fb = sce1);
}
(s12fa = s12fb);
}
return s12fa;
}
if ((scdf == 6))
{
float3 s12fc = {0, 0, 0};
bool s12fd = (scde > 1.35300004);
if (s12fd)
{
(s12fd = (scde < 1.38300002));
}
if (s12fd)
{
(s12fc = sce2);
}
else
{
(s12fc = sce0);
}
return s12fc;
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
bool s12fe = (scef > 11.5);
if (s12fe)
{
(s12fe = (scef < 13.5));
}
if (s12fe)
{
float scf2 = (scf0 / 10.0);
(scf1 = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, scf2)));
(sced = 0.850000024);
(scee = 0.0);
(scec = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, scf2)));
return scf1;
}
bool s12ff = (scef > 13.5);
if (s12ff)
{
(s12ff = (scef < 15.5));
}
if (s12ff)
{
(scf1 = float3(0.0219999999, 0.0240000002, 0.0280000009));
(scec = 0.439999998);
(scee = 0.0);
return scf1;
}
bool s1300 = (scef > 9.5);
if (s1300)
{
(s1300 = (scef < 11.5));
}
if (s1300)
{
float scf3 = frac(((scf0 / 1.70000005) + (sce4 * 2.0)));
float scf4 = (smoothstep(0.0500000007, 0.5, scf3) * smoothstep(1.0, 0.550000012, scf3));
(scf1 = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sce8, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((scf0 / 5.0999999) - sce4)))) * (0.600000024 + (0.600000024 * scf4))));
(scec = 0.779999971);
return scf1;
}
bool s1301 = (scef > 15.5);
if (s1301)
{
(s1301 = (scef < 17.5));
}
if (s1301)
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
bool s1302 = (scef > 7.5);
if (s1302)
{
(s1302 = (scef < 8.5));
}
if (s1302)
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
bool s1303 = (scef > 3.5);
if (s1303)
{
(s1303 = (scef < 5.5));
}
bool scfc = s1303;
bool s1304 = (scef > 5.5);
if (s1304)
{
(s1304 = (scef < 7.5));
}
bool scfd = s1304;
bool s1305 = (scef > 8.5);
if (s1305)
{
(s1305 = (scef < 9.5));
}
bool scfe = s1305;
bool scff = (scef > 17.5);
if ((scfe || scff))
{
(scf0 = mod_emu(sce5, 100.0));
}
float s1306 = {0};
if (scfb)
{
(s1306 = 138.0);
}
else
{
float s1307 = {0};
if (scfc)
{
(s1307 = 147.0);
}
else
{
float s1308 = {0};
if (scfd)
{
(s1308 = 46.0);
}
else
{
float s1309 = {0};
if (scfe)
{
(s1309 = 68.0);
}
else
{
(s1309 = 560.0);
}
(s1308 = s1309);
}
(s1307 = s1308);
}
(s1306 = s1307);
}
float sd00 = s1306;
float s130a = {0};
if (scfb)
{
(s130a = 150.0);
}
else
{
float s130b = {0};
if (scfc)
{
(s130b = 45.0);
}
else
{
float s130c = {0};
if (scfd)
{
(s130c = 655.0);
}
else
{
float s130d = {0};
if (scfe)
{
(s130d = 70.0);
}
else
{
(s130d = 38.0);
}
(s130c = s130d);
}
(s130b = s130c);
}
(s130a = s130b);
}
float sd01 = s130a;
if (scfd)
{
(scf0 *= 3.44700003);
}
float2 sd02 = vec2_ctor((sce4 * sd00), scf0);
float2 sd03 = max(float2(0.0799999982, 0.0799999982), fwidth(sd02));
float s130e = {0};
if (scff)
{
(s130e = 999.0);
}
else
{
(s130e = min(sd02.x, (sd00 - sd02.x)));
}
float sd04 = s130e;
float sd05 = min(scf0, (sd01 - scf0));
float sd06 = min(sd04, sd05);
bool sd07 = (sd04 < sd05);
float3 s130f = {0, 0, 0};
if (scff)
{
float3 s1310 = {0, 0, 0};
if ((scea > 0.5))
{
(s1310 = sce6);
}
else
{
(s1310 = sce9);
}
float s1311 = {0};
if ((scea > 0.5))
{
(s1311 = 0.300000012);
}
else
{
(s1311 = 0.519999981);
}
(s130f = lerp(s1310, float3(0.0199999996, 0.0219999999, 0.0270000007), s1311));
}
else
{
float3 s1312 = {0, 0, 0};
if (scfe)
{
(s1312 = (lerp(sce9, sce7, 0.5) * 0.819999993));
}
else
{
float3 s1313 = {0, 0, 0};
if ((scea > 0.5))
{
(s1313 = sce6);
}
else
{
float s1314 = {0};
if (scfb)
{
(s1314 = 0.920000017);
}
else
{
(s1314 = 1.0);
}
(s1313 = (sce9 * s1314));
}
(s1312 = s1313);
}
(s130f = s1312);
}
(scf1 = s130f);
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
float s1315 = {0};
if (sd07)
{
(s1315 = scf0);
}
else
{
(s1315 = sd02.x);
}
float s1316 = {0};
if (sd07)
{
(s1316 = sd03.x);
}
else
{
(s1316 = sd03.y);
}
float s1317 = {0};
if (sd07)
{
(s1317 = sd03.y);
}
else
{
(s1317 = sd03.x);
}
float3 sd0f = f_puntoTuta(sd0e, s1315, 3.5, s1316, s1317);
float s1318 = {0};
if (sd07)
{
(s1318 = sd03.x);
}
else
{
(s1318 = sd03.y);
}
float sd10 = s1318;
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
float s1319 = {0};
if ((sd19 < 0.360000014))
{
(s1319 = sd19);
}
else
{
(s1319 = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd19 - 0.360000014)) / 0.400000006))))));
}
float sd1a = s1319;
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
float f_caso(in float2 see3);
;
float f_onde(in float2 see6);
;
float4 f_cella_int(in int sec2);
;
float2 f_filaCalzone(in float sd2d, in float sd2e, in float sd2f)
{
float sd30 = (1.0 - smoothstep(0.800000012, 2.20000005, sd2f));
float sd31 = abs(sd2d);
return vec2_ctor(((smoothstep((0.550000012 + (sd2f * 0.5)), 0.200000003, sd31) * step(0.340000004, frac((sd2e * 290.0)))) * sd30), (smoothstep((1.5 + sd2f), 0.200000003, sd31) * (1.0 - smoothstep(2.0, 7.0, sd2f))));
}
void f_cuciCalzone(inout float3 sd33, in float sd34, in float sd35, in float sd36, in float sd37)
{
float3 sd38 = (1.0 - smoothstep(float3(0.800000012, 2.0, 2.5), float3(2.20000005, 7.0, 9.0), vec3_ctor(sd36)));
float2 sd39 = abs((sd34 - float2(2.20000005, 6.5999999)));
float4 sd3a = vec2_ctor((0.550000012 + (sd36 * 0.5)), (1.5 + sd36)).xxyy;
float4 sd3b = clamp(((vec4_ctor(sd39, sd39) - sd3a) / (0.200000003 - sd3a)), 0.0, 1.0);
(sd3b = ((sd3b * sd3b) * (3.0 - (2.0 * sd3b))));
(sd3b.xy *= step(float2(0.340000004, 0.340000004), frac(((sd35 + float2(0.0, 0.00170000002)) * 290.0))));
float sd3c = (max(sd3b.x, sd3b.y) * sd38.x);
float sd3d = (max(sd3b.z, sd3b.w) * sd38.y);
float sd3e = (smoothstep((1.10000002 + sd36), 0.100000001, abs(sd34)) * sd38.z);
(sd33 *= ((1.0 - (0.400000006 * sd3e)) - (0.129999995 * sd3d)));
(sd33 = lerp(sd33, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd33 * 1.5) + 0.0350000001)), (sd3c * 0.800000012)));
(sca1 += (((((0.000419999997 * smoothstep(-0.600000024, 0.600000024, sd34)) * smoothstep(9.0, 7.0, sd34)) - (0.000260000001 * sd3d)) + (0.000199999995 * sd3c)) * sd37));
}
float3 f_taglioCalzone_int(in float3 sd40, in float3 sd41, in int sd42, in float sd43, inout float sd44)
{
float3 sd45 = _uvRest;
float sd46 = sd45.y;
float2 sd47 = vec2_ctor(((abs(sd45.x) - 0.0879999995) - (0.0289999992 * clamp(((0.894999981 - sd46) / 0.800000012), 0.0, 1.0))), (sd45.z + 0.00400000019));
float sd48 = max(length(sd47), 0.00999999978);
float sd49 = atan_emu(sd47.x, sd47.y);
float sd4a = abs(sd49);
float sd4b = ((sd49 - 1.62) * sd48);
float3 sd4c = lerp((sd40 * 0.419999987), float3(0.0140000004, 0.0170000009, 0.0240000002), 0.349999994);
float sd4d = dot(sd40, float3(0.300000012, 0.550000012, 0.150000006));
float3 s131a = {0, 0, 0};
if ((sd4d < 0.0299999993))
{
(s131a = ((sd40 * 1.89999998) + 0.0120000001));
}
else
{
(s131a = (sd40 * 0.699999988));
}
float3 sd4e = s131a;
(sd44 = 1000.0);
if ((sd42 == 1))
{
float sd4f = (0.0299999993 + (0.0199999996 * smoothstep(0.300000012, 0.800000012, sd46)));
float sd50 = (abs(sd4b) - sd4f);
(sd40 = lerp(sd40, sd41, smoothstep(sd43, (-sd43), sd50)));
(sd44 = sd50);
}
else
{
if ((sd42 == 2))
{
float sd51 = max((abs(((sd46 - 0.485000014) - (0.0199999996 * cos((sd49 * 2.0))))) - 0.135000005), ((sd4a - 1.01999998) * sd48));
(sd40 = lerp(sd40, sd4c, (smoothstep(sd43, (-sd43), sd51) * 0.850000024)));
(sd44 = sd51);
}
else
{
if ((sd42 == 3))
{
float sd52 = (abs(((sd49 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd46))) * sd48)) - 0.00419999985);
(sd40 = lerp(sd40, sd41, (smoothstep(sd43, (-sd43), sd52) * step(sd46, 0.800000012))));
float sd53 = ((sd49 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd46))) * sd48);
(sd40 = lerp(sd40, sd4c, ((smoothstep((-sd43), sd43, (sd53 - 0.00419999985)) * smoothstep(sd43, (-sd43), sd4b)) * 0.800000012)));
}
else
{
if ((sd42 == 4))
{
float sd54 = (((sd46 - 0.439999998) - (0.0299999993 * sin(sd49))) - (0.0140000004 * cos(sd49)));
(sd40 = lerp(sd40, sd4c, (smoothstep(sd43, (-sd43), sd54) * 0.899999976)));
(sd40 = lerp(sd40, sd41, smoothstep(sd43, (-sd43), (abs((sd54 - 0.00899999961)) - 0.00449999981))));
(sd44 = sd54);
}
else
{
if ((sd42 == 5))
{
float sd55 = (abs((abs((sd4b - 0.00600000005)) - 0.0130000003)) - 0.00620000018);
(sd40 = lerp(sd40, sd41, (smoothstep(sd43, (-sd43), sd55) * smoothstep(0.189999998, 0.200000003, sd46))));
(sd44 = sd55);
}
else
{
if ((sd42 == 6))
{
float2 sd56 = (vec2_ctor(((sd49 * sd48) + (sd45.x * 0.300000012)), sd46) * 13.0);
(sd56 += (0.5 * vec2_ctor(f_onde((sd56 * 0.5)), f_onde(((sd56 * 0.5) + 7.0)))));
float2 sd57 = floor(sd56);
float2 sd58 = frac(sd56);
float s131b = {0};
if ((f_caso(sd57) > 0.5))
{
(s131b = 1.0);
}
else
{
(s131b = -1.0);
}
float s131c = {0};
if ((f_caso(sd57) > 0.5))
{
(s131c = 0.0);
}
else
{
(s131c = 1.0);
}
float sd59 = step(((sd58.x * s131b) + s131c), sd58.y);
float sd5a = f_caso((sd57 + (sd59 * 17.0)));
(sd40 = lerp(sd40, sd4e, ((step(0.449999988, sd5a) * 0.75) + (step(0.819999993, sd5a) * 0.25))));
}
}
}
}
}
}
return sd40;
}
void f_calzoniNeve_int(inout float3 sd5c, in float3 sd5d, in float3 sd5e, in int sd5f, in float sd60, in float sd61, in float sd62)
{
float3 sd63 = _uvRest;
float sd64 = abs(sd63.x);
float sd65 = sd63.y;
float sd66 = clamp(((0.894999981 - sd65) / 0.800000012), 0.0, 1.0);
float2 sd67 = vec2_ctor(((sd64 - 0.0879999995) - (0.0289999992 * sd66)), (sd63.z + 0.00400000019));
float sd68 = max(length(sd67), 0.00999999978);
float sd69 = atan_emu(sd67.x, sd67.y);
float sd6a = abs(sd69);
float sd6b = max(0.00039999999, (sd60 * 0.000600000028));
float sd6c = smoothstep(0.800000012, 0.74000001, sd65);
float sd6d = ((sd69 - 1.62) * sd68);
float sd6e = ((sd69 + 1.62) * sd68);
float sd6f = smoothstep(1.35000002, 0.899999976, sd6a);
float sd70 = smoothstep(1.75, 2.29999995, sd6a);
float sd71 = {0};
(sd5c = f_taglioCalzone_int(sd5c, sd5e, sd5f, sd6b, sd71));
if ((sd61 < 0.00999999978))
{
return;
}
if ((sd5f != 5))
{
f_cuciCalzone(sd5c, (sd6d * 1000.0), sd65, sd60, sd61);
}
f_cuciCalzone(sd5c, ((-sd6e) * 1000.0), sd65, sd60, (sd61 * sd6c));
bool s131d = (abs(sd71) < 0.0120000001);
if (s131d)
{
(s131d = (sd5f != 5));
}
if (s131d)
{
float s131e = {0};
if ((sd5f == 1))
{
(s131e = sd65);
}
else
{
(s131e = (sd69 * sd68));
}
f_cuciCalzone(sd5c, (sd71 * 1000.0), s131e, sd60, sd61);
}
if ((sd6a > 1.5))
{
f_cuciCalzone(sd5c, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sd64))) - sd65) * 1000.0), sd63.x, sd60, sd61);
}
float sd72 = ((((abs((sd65 - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sd63.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s131f = (sd64 < 0.061999999);
if (s131f)
{
(s131f = (abs(sd72) < 12.0));
}
if (s131f)
{
f_cuciCalzone(sd5c, sd72, (sd63.z + sd65), sd60, sd61);
}
{ for(int sd73 = {0}; (sd73 < 2); (sd73++))
{
float s1320 = {0};
if ((sd73 == 0))
{
(s1320 = 1.0);
}
else
{
(s1320 = -1.0);
}
float sd74 = s1320;
float sd75 = ((1.62 - sd6a) / 0.720000029);
bool s1321 = (sd75 < 0.0);
if ((!s1321))
{
(s1321 = (sd75 > 1.0));
}
if (s1321)
{
continue;
}
float sd76 = ((((sd65 - 0.49000001) - (sd74 * (0.0520000011 - (0.0260000005 * sd75)))) * 1000.0) * sd74);
float sd77 = (1.0 - smoothstep(0.75, 1.0, sd75));
float2 sd78 = f_filaCalzone((sd76 - 2.4000001), (sd6a * sd68), sd60);
float sd79 = ((smoothstep((1.20000005 + sd60), 0.100000001, abs(sd76)) * sd77) * (1.0 - smoothstep(2.5, 9.0, sd60)));
(sd5c *= (1.0 - (0.360000014 * sd79)));
(sd5c = lerp(sd5c, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd5c * 1.5) + 0.0350000001)), ((sd78.x * sd77) * 0.75)));
(sca1 += (((-0.00039999999 * sd79) + (((0.00109999999 * exp((((-sd76) * sd76) * 0.00600000005))) * sd77) * step(0.0, (-sd76)))) * sd61));
}
}
int s1322 = {0};
if ((sd63.x < 0.0))
{
(s1322 = 195);
}
else
{
(s1322 = 194);
}
float sd7a = smoothstep(0.25, 1.10000002, f_cella_int(s1322).w);
int s1323 = {0};
if ((sd63.x < 0.0))
{
(s1323 = 213);
}
else
{
(s1323 = 212);
}
float sd7b = smoothstep(0.349999994, 1.45000005, f_cella_int(s1323).w);
bool s1324 = (sd63.z < 0.0);
if (s1324)
{
(s1324 = (sd65 > 0.680000007));
}
if (s1324)
{
if ((sd64 < 0.0120000001))
{
f_cuciCalzone(sd5c, (sd63.x * 1000.0), sd65, sd60, sd61);
}
float sd7c = ((sd7b * exp((((-sd64) * sd64) / 0.000449999992))) * smoothstep(0.689999998, 0.74000001, sd65));
(sd5c *= (1.0 - (0.419999987 * sd7c)));
(sc9e *= (1.0 - (0.349999994 * sd7c)));
}
{
float sd7d = ((sd7b * exp((((-((sd65 - 0.639999986) + (0.100000001 * (sd64 - 0.100000001)))) * ((sd65 - 0.639999986) + (0.100000001 * (sd64 - 0.100000001)))) / 0.000150000007))) * smoothstep(2.0, 2.5999999, sd6a));
(sd5c *= (1.0 - (0.200000003 * sd7d)));
}
float sd7e = f_onde(vec2_ctor(((sd69 * 2.0999999) + (sd63.x * 9.0)), (sd65 * 9.0)));
float sd7f = (((sd65 + (0.0199999996 * sin(((sd69 * 1.70000005) + (sd7e * 4.0))))) + (0.0160000008 * sd7e)) * 1.0);
float sd80 = (((pow((0.5 + (0.5 * sin(((sd7f * 104.0) + (sd7e * 2.5999999))))), 1.70000005) * smoothstep(0.215000004, 0.254999995, sd65)) * smoothstep(0.38499999, 0.289999992, sd65)) * smoothstep(0.25, 0.600000024, (f_onde(vec2_ctor(((sd69 * 1.29999995) + 3.0), (sd65 * 26.0))) + (0.25 * sd70))));
float sd81 = (((pow((0.5 + (0.5 * sin((((sd65 + (((0.100000001 * abs((sd69 - (3.1400001 * sign(sd69))))) * sd68) * sign((sd65 - 0.485000014)))) * 118.0) + (sd7e * 1.60000002))))), 1.79999995) * smoothstep(0.0850000009, 0.00999999978, abs((sd65 - 0.485000014)))) * sd70) * sd7a);
float sd82 = ((((pow((0.5 + (0.5 * sin((((sd65 - (sd64 * 1.10000002)) * 92.0) + (sd7e * 2.20000005))))), 1.89999998) * smoothstep(0.644999981, 0.699999988, sd65)) * smoothstep(0.800000012, 0.75, sd65)) * sd6f) * smoothstep(0.170000002, 0.100000001, sd64));
float s148b = (0.5 + (0.5 * sin(((atan_emu((sd64 - 0.0120000001), (sd65 - 0.689999998)) * 9.0) + (sd7e * 1.60000002)))));
float sd83 = ((((s148b * s148b) * smoothstep(1.89999998, 2.5, sd6a)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sd64, (sd65 - 0.699999988))))) * sd7b);
float sd84 = ((((sd83 * 0.699999988) + (sd80 * 0.800000012)) + sd81) + (sd82 * 0.800000012));
float sd85 = (1.0 - smoothstep(4.0, 14.0, sd60));
(sca1 += ((sd84 * 0.00209999993) * sd61));
float s1325 = {0};
if (((((sd80 + sd81) + sd82) + sd83) > 0.0199999996))
{
(s1325 = 1.0);
}
else
{
(s1325 = 0.0);
}
(sd5c *= (1.0 + (((0.109999999 * sd84) - ((0.0549999997 * s1325) * smoothstep(0.300000012, 0.0, sd84))) * sd85)));
float sd86 = (max((exp(((-dot(vec2_ctor((sd69 * sd68), (sd65 - 0.5)), vec2_ctor((sd69 * sd68), (sd65 - 0.5)))) / 0.00319999992)) * step(sd6a, 1.39999998)), ((exp((((-(sd65 - 0.74000001)) * (sd65 - 0.74000001)) / 0.00359999994)) * sd70) * 0.800000012)) * (0.400000006 + (0.600000024 * sd62)));
(sd5c = lerp(sd5c, ((sd5c * 1.17999995) + 0.00800000038), (sd86 * 0.550000012)));
(sc9c = clamp((sc9c - (0.0900000036 * sd86)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sd88, in float3 sd89, in float3 sd8a, in float3 sd8b, in int sd8c, in bool sd8d, in float sd8e, in float sd8f, in float sd90, in float sd91, in float sd92, in float sd93, in float sd94, in float sd95, in float sd96)
{
float3 sd97 = _uvRest;
float sd98 = dot(sd88, float3(0.300000012, 0.550000012, 0.150000006));
float3 s1326 = {0, 0, 0};
if ((sd98 < 0.0399999991))
{
(s1326 = ((sd88 * 1.89999998) + 0.0140000004));
}
else
{
(s1326 = (sd88 * 0.660000026));
}
float3 sd99 = s1326;
float sd9a = atan_emu(sd97.x, (sd97.z + 0.00999999978));
if ((sd8c == 0))
{
float2 s1327 = {0, 0};
if (sd8d)
{
(s1327 = vec2_ctor((sd97.z * 1.5), ((sd97.y - abs(sd97.x)) * 0.800000012)));
}
else
{
(s1327 = vec2_ctor((sd9a * 0.170000002), sd97.y));
}
float2 sd9b = (s1327 * 11.0);
(sd9b += (0.600000024 * vec2_ctor(f_onde((sd9b * 0.600000024)), f_onde(((sd9b * 0.600000024) + 5.0)))));
float2 sd9c = floor(sd9b);
float2 sd9d = frac(sd9b);
bool sd9e = (f_caso(sd9c) > 0.5);
float s1328 = {0};
if (sd9e)
{
(s1328 = step(sd9d.x, sd9d.y));
}
else
{
(s1328 = (2.0 + step((1.0 - sd9d.x), sd9d.y)));
}
float sd9f = f_caso((sd9c + (s1328 * 17.0)));
(sd88 = lerp(sd88, sd99, (step(0.449999988, sd9f) * 0.800000012)));
(sd88 = lerp(sd88, sd8a, (step(0.860000014, sd9f) * 0.899999976)));
}
if ((sd8c == 1))
{
{ for(int sda0 = {0}; (sda0 < 3); (sda0++))
{
float sda1 = ((sd8e + 0.075000003) + (0.0340000018 * float_ctor_int(sda0)));
float3 s1329 = {0, 0, 0};
if ((sda0 == 1))
{
(s1329 = sd8b);
}
else
{
(s1329 = sd8a);
}
(sd88 = lerp(sd88, s1329, smoothstep(sd94, (-sd94), (abs(sda1) - 0.0125000002))));
}
}
}
bool s132a = (sd8c == 2);
if (s132a)
{
(s132a = (!sd8d));
}
if (s132a)
{
float sda2 = ((abs((frac((sd9a * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sda3 = ((sd8f - 0.075000003) + sda2);
(sd88 = lerp(sd88, sd89, ((smoothstep(sd94, (-sd94), (abs(sda3) - 0.0170000009)) * step(0.0, sd8f)) * step(sd90, 0.0))));
(sd88 = lerp(sd88, sd8b, ((smoothstep(sd94, (-sd94), (abs((sda3 + 0.0399999991)) - 0.00700000022)) * step(0.0, sd8f)) * step(sd90, 0.0))));
}
bool s132b = (sd8c == 3);
if (s132b)
{
(s132b = (!sd8d));
}
if (s132b)
{
float sda4 = ((f_onde(vec2_ctor(((sd97.z * 13.0) + (sd97.x * 9.0)), (sd97.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sd97.z * 31.0), (sd97.y * 27.0))) * 0.300000012));
float sda5 = frac((sda4 * 9.0));
float sda6 = max(fwidth((sda4 * 9.0)), 0.0199999996);
(sd88 = lerp(sd88, lerp(sd88, sd8b, 0.550000012), ((smoothstep((0.100000001 + sda6), 0.100000001, min(sda5, (1.0 - sda5))) * smoothstep(0.0, sd94, sd93)) * (1.0 - smoothstep(0.300000012, 0.899999976, sda6)))));
}
if ((sd8c == 5))
{
float s132c = {0};
if (sd8d)
{
(s132c = (sd97.y - abs(sd97.x)));
}
else
{
(s132c = (sd97.y + (0.550000012 * abs(sd97.x))));
}
float sda7 = frac((s132c * 15.0));
float sda8 = ((fwidth(sd97.y) * 15.0) + 0.00999999978);
float sda9 = (smoothstep((0.5 + sda8), (0.5 - sda8), sda7) * smoothstep(0.0, sda8, sda7));
if (sd8d)
{
(sd88 = lerp(sd88, sd99, (sda9 * 0.550000012)));
}
else
{
(sd88 = lerp(sd88, sd8a, ((sda9 * step(0.0, sd8f)) * step(sd90, 0.0))));
}
}
bool s132e = (sd8c == 6);
if (s132e)
{
(s132e = (!sd8d));
}
bool s132d = s132e;
if (s132d)
{
(s132d = (sd8e < -0.0500000007));
}
if (s132d)
{
float2 sdaa = (vec2_ctor(((sd9a * 0.155000001) + sd97.y), ((sd9a * 0.155000001) - sd97.y)) * 17.0);
float2 sdab = abs((frac(sdaa) - 0.5));
float sdac = (0.5 - max(sdab.x, sdab.y));
float sdad = max((sd96 * 0.0170000009), 0.0120000001);
float sdae = smoothstep((0.0500000007 + sdad), 0.00999999978, sdac);
(sd88 *= (1.0 - ((0.300000012 * sdae) * (1.0 - smoothstep(0.0500000007, 0.200000003, sdad)))));
(sca1 += ((0.00159999996 * smoothstep(0.0, 0.300000012, sdac)) * sd95));
}
}
void f_giaccaNeve_int(inout float3 sdb0, in float3 sdb1, in float3 sdb2, in float3 sdb3, in int sdb4, in bool sdb5, in bool sdb6, in float sdb7, in float sdb8, in float sdb9, in float sdba, in float sdbb)
{
bool sdbc = (_uvUvp.y > 0.644999981);
float s132f = {0};
if (sdbc)
{
(s132f = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s132f = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float sdbd = s132f;
float sdbe = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float sdbf = (1.0 - abs(sdbe));
float sdc0 = (sdbf * sdbf);
float sdc1 = abs(_uvRest.x);
float sdc2 = dot(vec3_ctor((sdc1 - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool sdc3 = (sdb4 > 6);
if (sdc3)
{
(sdb4 -= 7);
}
bool s1330 = (sdb4 == 2);
if ((!s1330))
{
(s1330 = (sdb4 == 5));
}
bool sdc4 = s1330;
float s1331 = {0};
if (sdc4)
{
(s1331 = ((sdc1 - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s1331 = ((_uvRest.y - 1.38300002) + (0.419999987 * sdc1)));
}
float sdc5 = s1331;
if ((!sdc4))
{
(sdc5 += ((0.159999996 * smoothstep(-0.112000003, -0.0659999996, ((0.699999988 * (sdc1 - 0.209999993)) + (0.691999972 * (_uvRest.y - 1.42799997))))) * smoothstep(0.0350000001, 0.0850000009, sdc2)));
}
float sdc6 = (min(sdc5, (0.136999995 - sdc2)) * 1.45000005);
float s1332 = {0};
if (sdbc)
{
(s1332 = (0.870000005 - sdbd));
}
else
{
(s1332 = (sdbd - 0.0850000009));
}
float sdc7 = s1332;
float sdc8 = max(0.000199999995, (fwidth(sdc6) * 0.550000012));
float sdc9 = smoothstep((-sdc8), sdc8, sdc6);
float sdca = (1.0 - smoothstep((-sdc8), sdc8, sdc7));
float sdcb = min(abs(sdc6), abs(sdc7));
float3 sdcc = sdb1;
float sdcd = (smoothstep((-sdc8), sdc8, (sdc6 + 0.0430000015)) - sdc9);
if ((sdb4 >= 0))
{
float s1333 = {0};
if (sdbc)
{
(s1333 = sdc6);
}
else
{
(s1333 = ((sdbd - 0.495000005) + (0.101999998 * sdc0)));
}
float sdce = s1333;
float s1334 = {0};
if (sdbc)
{
(s1334 = ((0.600000024 - sdbd) + (0.0659999996 * sdbe)));
}
else
{
(s1334 = ((sdbd - 0.660000026) + (0.129999995 * sdc0)));
}
float sdcf = s1334;
float sdd0 = smoothstep((-sdc8), sdc8, sdce);
float sdd1 = smoothstep((-sdc8), sdc8, sdcf);
float sdd2 = (((sdbf - 0.600000024) + (0.140000001 * abs((sdbd - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, sdbd)));
(sdd2 -= (0.899999976 * smoothstep(0.660000026, 0.800000012, sdbd)));
float sdd3 = smoothstep((-sdc8), sdc8, sdd2);
if ((sdb4 == 1))
{
(sdcc = lerp(lerp(sdb1, sdb3, sdcd), sdb2, sdc9));
}
if ((sdb4 == 2))
{
float3 s1335 = {0, 0, 0};
if (sdbc)
{
(s1335 = sdb1);
}
else
{
(s1335 = lerp(lerp(sdb1, sdb2, sdd0), lerp(sdb1, sdb3, ((1.0 - sdd3) * ((1.0 - sdc9) - sdcd))), sdd1));
}
(sdcc = s1335);
}
if ((sdb4 == 3))
{
float s1336 = {0};
if (sdbc)
{
(s1336 = sdc9);
}
else
{
(s1336 = max(sdc9, sdd3));
}
(sdcc = lerp(sdb1, sdb2, s1336));
}
if ((sdb4 == 4))
{
(sdcc = lerp(sdb2, sdb1, sdd1));
}
if ((sdb4 == 5))
{
float3 s1337 = {0, 0, 0};
if (sdbc)
{
(s1337 = sdb1);
}
else
{
(s1337 = lerp(lerp(sdb2, sdb3, sdd0), sdb1, sdd1));
}
(sdcc = s1337);
}
if ((sdb4 == 6))
{
(sdcc = lerp(sdb1, sdb3, sdcd));
}
if (sdc3)
{
f_stampaNeve_int(sdcc, sdb1, sdb2, sdb3, sdb4, sdbc, sdc6, sdce, sdcf, sdbf, sdbd, sdd2, sdc8, sdb8, sdb7);
}
bool s1338 = (!sdbc);
if (s1338)
{
bool s133a = (sdb4 == 2);
if ((!s133a))
{
(s133a = (sdb4 == 4));
}
bool s1339 = s133a;
if ((!s1339))
{
(s1339 = (sdb4 == 5));
}
(s1338 = s1339);
}
if (s1338)
{
float s133b = {0};
if ((sdb4 == 4))
{
(s133b = abs(sdcf));
}
else
{
(s133b = min(abs(sdce), abs(sdcf)));
}
(sdcb = min(sdcb, s133b));
}
bool s133c = (sdb4 == 1);
if ((!s133c))
{
(s133c = (sdb4 == 6));
}
if (s133c)
{
(sdcb = min(sdcb, abs((sdc6 + 0.0430000015))));
}
float3 s133d = {0, 0, 0};
bool s133e = sdbc;
if (s133e)
{
bool s133f = (sdb4 == 1);
if ((!s133f))
{
(s133f = (sdb4 == 3));
}
(s133e = s133f);
}
if (s133e)
{
(s133d = sdb2);
}
else
{
(s133d = sdb1);
}
float3 sdd4 = s133d;
float3 s1340 = {0, 0, 0};
bool s1341 = (sdb4 == 4);
if (s1341)
{
(s1341 = (!sdbc));
}
if (s1341)
{
(s1340 = sdb2);
}
else
{
float s1342 = {0};
if (sdbc)
{
(s1342 = 0.5);
}
else
{
(s1342 = 0.550000012);
}
(s1340 = (sdd4 * s1342));
}
(sdcc = lerp(sdcc, s1340, sdca));
float s1343 = {0};
if (sdbc)
{
(s1343 = ((sdbd - 0.564999998) + (0.108000003 * sdbe)));
}
else
{
(s1343 = (sdd2 - 0.0939999968));
}
float sdd5 = s1343;
bool s1344 = sdc3;
if (s1344)
{
(s1344 = (sdb4 == 1));
}
if (s1344)
{
(sdd5 = min(sdd5, ((-sdc6) - 0.200000003)));
}
float sdd6 = (smoothstep((-sdc8), sdc8, sdd5) * (1.0 - sdca));
float sdd7 = (1.0 - smoothstep((0.0130000003 - sdc8), (0.0130000003 + sdc8), abs((sdd5 + 0.0250000004))));
float3 sdd8 = lerp((sdcc * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s1345 = {0, 0, 0};
if ((sdb4 == 0))
{
(s1345 = sdb1);
}
else
{
float3 s1346 = {0, 0, 0};
if ((sdb4 == 3))
{
(s1346 = sdb2);
}
else
{
(s1346 = sdb3);
}
(s1345 = s1346);
}
float3 sdd9 = s1345;
if (sdbc)
{
(sdcc = lerp(sdcc, sdd8, (sdd6 * 0.899999976)));
(sdcc = lerp(sdcc, sdd9, (sdd7 * 0.910000026)));
}
else
{
(sdcc = lerp(sdcc, sdd8, (sdd6 * 0.74000001)));
(sdcc = lerp(sdcc, sdd9, (((sdd7 * 0.620000005) * (1.0 - sdc9)) * (1.0 - sdca))));
}
if (sdc4)
{
float sdda = smoothstep((-sdc8), sdc8, (sdc6 + 0.0340000018));
float3 s1347 = {0, 0, 0};
if ((sdb4 == 5))
{
(s1347 = sdb3);
}
else
{
(s1347 = sdb1);
}
(sdcc = lerp(sdcc, lerp(s1347, sdb2, sdc9), sdda));
(sdcb = min(sdcb, abs((sdc6 + 0.0340000018))));
}
(sdcb = min(sdcb, abs(sdd5)));
(sdb0 = lerp(sdcc, sdb0, sdbb));
}
float s1348 = {0};
if (sdbc)
{
(s1348 = 570.0);
}
else
{
(s1348 = 745.0);
}
float sddb = (sdcb * s1348);
float s1349 = {0};
if (sdbc)
{
(s1349 = 840.0);
}
else
{
(s1349 = 1280.0);
}
float sddc = (_uvUvp.x * s1349);
float sddd = (1.0 - smoothstep(0.850000024, 2.0999999, sdb7));
float sdde = (1.0 - smoothstep(0.349999994, (2.79999995 + (sdb7 * 0.379999995)), sddb));
float sddf = min(abs((sddb - 3.0)), abs((sddb - 7.5)));
float sde0 = (1.0 - smoothstep(0.280000001, 1.29999995, sddf));
float sde1 = ((sde0 * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((sddc / 3.5999999)) - 0.5))))) * sddd);
float sde2 = ((1.0 - smoothstep(2.0, 11.0, sdb7)) * (1.0 - sdbb));
float s134a = {0};
if (sdbc)
{
(s134a = 0.0);
}
else
{
(s134a = (smoothstep(0.720000029, 0.954999983, sdbf) * (1.0 - smoothstep(0.639999986, 0.74000001, sdbd))));
}
float sde3 = max(sdca, s134a);
float sde4 = ((sdca * abs((frac((sddc / 3.79999995)) - 0.5))) * sddd);
float sde5 = ((((0.000339999999 * sde1) - (0.000560000015 * sdde)) - ((0.000220000002 * sde0) * sddd)) + (0.000390000001 * sde4));
(sca1 += ((sde5 * sde2) * sdb8));
(sc9e *= (1.0 - ((0.25999999 * sdde) * sde2)));
(sdb0 *= ((1.0 - (0.0700000003 * sde3)) - (sde2 * (((0.25 * sdde) + ((0.119999997 * sde0) * sddd)) + (0.25 * sde4)))));
(sdb0 = lerp(sdb0, min(float3(0.839999974, 0.839999974, 0.839999974), ((sdb0 * 1.49000001) + 0.0460000001)), ((sde1 * 0.769999981) * sde2)));
float s134b = {0};
if (sdb5)
{
(s134b = 0.785000026);
}
else
{
float s134c = {0};
if (sdb6)
{
(s134c = 0.833999991);
}
else
{
(s134c = 0.875999987);
}
(s134b = s134c);
}
float sde6 = s134b;
float sde7 = lerp(0.5, sdb9, (1.0 - smoothstep(0.649999976, 3.0, sdb7)));
float sde8 = ((sdba - 0.5) * (1.0 - smoothstep(3.0, 11.0, sdb7)));
(sc9c = clamp((((sde6 + (0.0799999982 * sde3)) + (0.0759999976 * (sde7 - 0.5))) - (0.0820000023 * sde8)), 0.649999976, 0.949999988));
float s134d = {0};
if (sdb5)
{
(s134d = 0.159999996);
}
else
{
float s134e = {0};
if (sdb6)
{
(s134e = 0.219999999);
}
else
{
(s134e = 0.319999993);
}
(s134d = s134e);
}
(sc9f = s134d);
float s134f = {0};
if (sdb5)
{
(s134f = 0.790000021);
}
else
{
(s134f = 1.0);
}
(sc9b = s134f);
float s1350 = {0};
if (sdb5)
{
(s1350 = 0.135000005);
}
else
{
(s1350 = 0.0820000023);
}
(sdb0 *= (1.0 + (s1350 * sde8)));
}
void f_bottoncino(inout float3 se10, in float2 se11, in float se12, in float3 se13, in float se14)
{
float se15 = (length(se11) / se12);
if ((se15 > 1.60000002))
{
return;
}
float se16 = max(fwidth(se15), 0.0199999996);
float se17 = smoothstep((1.0 + se16), (1.0 - se16), se15);
float2 se18 = ((abs(se11) / se12) - 0.239999995);
(se10 = lerp((se10 * (1.0 - (0.300000012 * smoothstep(1.60000002, 1.0, se15)))), ((se13 * (0.800000012 + (0.349999994 * smoothstep(0.620000005, 0.800000012, se15)))) * (1.0 - (0.75 * smoothstep((0.159999996 + se16), (0.159999996 - se16), length(se18))))), se17));
(sc9c = lerp(sc9c, 0.340000004, se17));
(sc9b *= (1.0 - se17));
(sca1 += ((0.00109999999 * smoothstep(1.04999995, 0.850000024, se15)) * se14));
}
void f_collettoGente(inout float3 se1a, in bool se1b, in float se1c, in float se1d)
{
if (se1b)
{
float se1e = abs(_uvRest.x);
float se1f = sin(((_uvRest.x * 9000.0) + (_uvRest.y * 5200.0)));
(se1a = ((float3(0.360000014, 0.0199999996, 0.0340000018) * (0.860000014 + (0.200000003 * f_onde((_uvRest.xy * 190.0))))) * (1.0 - ((0.349999994 * smoothstep(0.0160000008, 0.00800000038, se1e)) * step(0.00779999979, se1e)))));
(sca1 += ((3.9999999e-05 * se1f) * se1d));
(sc9c = 0.460000008);
return;
}
float se20 = ((_uvUvp.y - 0.981999993) * 3333.30005);
if ((se20 < 14.0))
{
f_cuciCalzone(se1a, se20, (_uvRest.x + _uvRest.z), se1c, se1d);
}
(se1a *= 1.03999996);
(sca1 += (((4.99999987e-05 * sin((((_uvRest.x + _uvRest.y) + _uvRest.z) * 7000.0))) * se1d) * (1.0 - smoothstep(0.200000003, 0.600000024, se1c))));
}
void f_camiciaGente_int(inout float3 se22, in float3 se23, in int se24, in float se25, in float se26, in bool se27)
{
float3 se28 = _uvRest;
float se29 = abs(se28.x);
float se2a = se28.y;
float se2b = max(0.00039999999, (se25 * 0.000600000028));
float se2c = ((((se29 - 0.209999993) * 0.694999993) - ((se2a - 1.42799997) * 0.703000009)) + (se28.z * 0.149000004));
bool se2d = (_uvUvp.y > 0.644999981);
bool s1351 = (se28.z > 0.0);
if (s1351)
{
(s1351 = (!se2d));
}
bool se2e = s1351;
if ((se24 == 3))
{
if (se2e)
{
float se2f = max(max(((se29 - 0.125) + ((0.100000001 * smoothstep(1.01999998, 1.13499999, se2a)) * 0.550000012)), (se2a - 1.13499999)), (0.985000014 - se2a));
if ((abs(se2f) < 0.0140000004))
{
f_cuciCalzone(se22, ((-se2f) * 1000.0), (se2a + se28.x), se25, se26);
}
if ((se2f < 0.0))
{
(sca1 += (0.00120000006 * se26));
}
float2 se30 = vec2_ctor((se28.x / 0.0135000004), (se2a - 1.245));
float se31 = floor(se30.x);
float se32 = (0.0120000001 + ((0.0850000009 * pow(f_caso(vec2_ctor(se31, 3.70000005)), 1.39999998)) * exp((((-se31) * se31) * 0.0120000001))));
float se33 = step(0.239999995, frac(((se2a - 1.245) * 110.0)));
float se34 = ((((step(abs((se31 + 0.5)), 8.0) * step(0.180000007, frac(se30.x))) * step(0.0, se30.y)) * step(se30.y, se32)) * lerp(se33, 0.75999999, smoothstep(2.0, 5.0, se25)));
(se22 = lerp(se22, lerp(se23, float3(0.850000024, 0.850000024, 0.850000024), (0.550000012 * smoothstep(0.0, 0.0900000036, se30.y))), (se34 * 0.920000017)));
(sc9c = lerp(sc9c, 0.479999989, se34));
float se35 = abs(((se29 - 0.0280000009) - ((0.00999999978 * sin(((se2a * 60.0) + (se28.x * 40.0)))) * 0.400000006)));
float se36 = ((smoothstep((0.0027999999 + se2b), (0.0027999999 - se2b), se35) * step((1.33500004 + (0.0199999996 * step(0.0, se28.x))), se2a)) * step(se2a, 1.47000003));
(se22 = lerp(se22, (float3(0.620000005, 0.620000005, 0.620000005) * (0.600000024 + (0.400000006 * step(0.5, frac((se2a * 260.0)))))), se36));
(sca1 += ((0.00139999995 * se36) * se26));
}
return;
}
float3 se37 = se22;
bool se38 = (se24 == 2);
float se39 = sin(((_uvUvp.x + _uvUvp.y) * 8000.0));
(sca1 += (((4.99999987e-05 * se39) * se26) * (1.0 - smoothstep(0.200000003, 0.600000024, se25))));
if (se2e)
{
float se3a = smoothstep(4.0, 7.0, se25);
float se3b = max((((1.39199996 + ((0.620000005 * abs((se29 - 0.0520000011))) * step(0.0520000011, se29))) + (1.25 * max(0.0, (0.0520000011 - se29)))) - se2a), (0.00400000019 - se29));
float se3c = (smoothstep(se2b, (-se2b), se3b) * se3a);
if ((se3c < 0.5))
{
if ((abs((se29 - 0.0160000008)) < 0.00899999961))
{
f_cuciCalzone(se22, (((0.0160000008 - se29) * 1000.0) + 2.0), se2a, se25, se26);
}
(sca1 += ((0.000600000028 * smoothstep(0.0164999999, 0.0149999997, se29)) * se26));
float se3d = ((se2a - 1.35500002) / 0.0780000016);
float se3e = floor((se3d + 0.5));
if ((se3e <= 0.0))
{
f_bottoncino(se22, vec2_ctor(se28.x, ((se3d - se3e) * 0.0780000016)), 0.0055999998, float3(0.74000001, 0.720000029, 0.660000026), se26);
}
}
bool s1352 = (!se38);
if (s1352)
{
(s1352 = (!se27));
}
if (s1352)
{
float2 se3f = vec2_ctor((se29 - 0.0879999995), (se2a - 1.26199996));
float se40 = max((abs(se3f.x) - 0.0460000001), max((se3f.y - 0.0520000011), ((-0.0520000011 - se3f.y) + ((0.00999999978 * abs(se3f.x)) / 0.0460000001))));
float se41 = (se2a - (1.29200006 - (0.0120000001 * (1.0 - (abs(se3f.x) / 0.0460000001)))));
if ((abs(se40) < 0.0120000001))
{
f_cuciCalzone(se22, ((-se40) * 1000.0), (se3f.x + se3f.y), se25, se26);
}
if ((se40 < 0.0))
{
(sca1 += (0.000699999975 * se26));
if ((abs(se41) < 0.00999999978))
{
f_cuciCalzone(se22, (se41 * 1000.0), se3f.x, se25, se26);
}
f_bottoncino(se22, (se3f - float2(0.0, 0.0370000005)), 0.00499999989, float3(0.74000001, 0.720000029, 0.660000026), se26);
}
}
(se22 = lerp((se22 * (1.0 - (((0.419999987 * smoothstep(0.0130000003, 0.0, se3b)) * (1.0 - se3c)) * se3a))), (se37 * 1.05999994), se3c));
(sca1 += ((0.00159999996 * se3c) * se26));
}
else
{
bool s1353 = (!se2d);
if (s1353)
{
(s1353 = (abs((se2a - 1.39199996)) < 0.0120000001));
}
if (s1353)
{
f_cuciCalzone(se22, ((1.39199996 - se2a) * 1000.0), se28.x, se25, se26);
}
}
if (se2d)
{
if ((abs((se2c - 0.425000012)) < 0.0120000001))
{
f_cuciCalzone(se22, ((se2c - 0.425000012) * 1000.0), se28.z, se25, se26);
}
if ((se2c > 0.425000012))
{
(sca1 += (0.000899999985 * se26));
}
}
bool s1354 = se38;
if (s1354)
{
(s1354 = (!se2d));
}
if (s1354)
{
float se42 = (se29 - max(0.0, ((se2a - 1.16499996) * 0.419999987)));
float se43 = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, se2a)) - se29);
float s1355 = {0};
if (se2e)
{
(s1355 = min((se42 + ((0.000500000024 * step(se2a, 1.16499996)) * 40.0)), se43));
}
else
{
(s1355 = se43);
}
float se44 = s1355;
float se45 = smoothstep((-se2b), se2b, se44);
if ((se2a < 1.16499996))
{
(se44 = se43);
(se45 = smoothstep((-se2b), se2b, se44));
}
float se46 = (abs((frac(((se29 + se2a) * 95.0)) - 0.5)) * 2.0);
float se47 = (1.0 - smoothstep(1.5, 4.0, se25));
float s1356 = {0};
if (se2e)
{
(s1356 = ((0.860000014 + (0.219999999 * lerp(0.5, se46, se47))) + (0.159999996 * f_onde((se28.xy * 300.0)))));
}
else
{
(s1356 = 0.720000029);
}
float3 se48 = (se23 * s1356);
(se22 = lerp((se22 * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se44)) * (1.0 - se45)))), se48, se45));
float s1357 = {0};
if (se2e)
{
(s1357 = ((9.99999975e-05 * se46) * se45));
}
else
{
(s1357 = 0.0);
}
(sca1 += (((0.00209999993 * se45) + s1357) * se26));
float s1358 = {0};
if (se2e)
{
(s1358 = 0.899999976);
}
else
{
(s1358 = 0.5);
}
(sc9c = lerp(sc9c, s1358, se45));
if ((se45 > 0.5))
{
if ((se44 < 0.0120000001))
{
f_cuciCalzone(se22, (se44 * 1000.0), se2a, se25, se26);
}
if (se2e)
{
bool s135a = (se2a < 1.16499996);
if (s135a)
{
(s135a = (se28.x > -0.00400000019));
}
bool s1359 = s135a;
if (s1359)
{
(s1359 = (se28.x < 0.0120000001));
}
if (s1359)
{
f_cuciCalzone(se22, ((se28.x - 0.00200000009) * -1000.0), se2a, se25, se26);
}
float se49 = ((se2a - 1.13999999) / 0.0480000004);
float se4a = floor((se49 + 0.5));
if ((se4a <= 0.0))
{
f_bottoncino(se22, vec2_ctor((se28.x + 0.00600000005), ((se49 - se4a) * 0.0480000004)), 0.00680000009, float3(0.460000008, 0.400000006, 0.300000012), se26);
}
float se4b = ((se2a - 1.07500005) - (0.159999996 * (se29 - 0.0900000036)));
float se4c = (abs((se29 - 0.0920000002)) - 0.0359999985);
float se4d = max(se4c, (abs(se4b) - 0.00650000013));
(se22 = lerp(se22, ((se23 * 1.70000005) + 0.0120000001), smoothstep(se2b, (-se2b), se4d)));
(se22 *= (1.0 - (0.5 * smoothstep((0.00219999999 + se2b), 0.00079999998, abs(se4d)))));
(sca1 += ((0.00079999998 * smoothstep(se2b, (-se2b), se4d)) * se26));
if ((se28.x > 0.0))
{
float2 se4e = (vec2_ctor((se29 - 0.0939999968), (se2a - 1.09599996)) / float2(0.0149999997, 0.0140000004));
float se4f = max(((abs(se4e.x) - 1.0) + (0.349999994 * se4e.y)), max((-se4e.y), ((se4e.y - 1.0) + (0.5 * abs(sin((se4e.x * 5.0)))))));
(se22 = lerp(se22, float3(0.720000029, 0.699999988, 0.660000026), smoothstep(0.0599999987, -0.0599999987, se4f)));
}
}
else
{
float se50 = abs((se2a - 1.09500003));
(se22 = lerp(se22, (se23 * 1.04999995), smoothstep((0.0130000003 + se2b), (0.0130000003 - se2b), se50)));
if ((abs((se50 - 0.0130000003)) < 0.00800000038))
{
f_cuciCalzone(se22, ((0.0130000003 - se50) * 1000.0), se28.x, se25, se26);
}
float se51 = max((abs((se29 - 0.0)) - 0.0140000004), (abs(se50) - 0.0170000009));
(se22 = lerp(se22, float3(0.400000006, 0.360000014, 0.280000001), smoothstep(se2b, (-se2b), (abs(se51) - 0.00219999999))));
}
}
if (se2e)
{
float2 se52 = vec2_ctor(se29, (se2a - 1.39999998));
float se53 = max((se29 - 0.0500000007), ((abs(se52.y) - 0.00700000022) - (0.300000012 * se29)));
float se54 = (smoothstep(se2b, (-se2b), se53) * smoothstep(4.0, 7.0, se25));
float3 se55 = (float3(0.300000012, 0.0219999999, 0.0350000001) * (0.75 + (0.5 * smoothstep(0.0, 0.0500000007, se29))));
(se22 = lerp(se22, lerp(se55, (se55 * 0.550000012), smoothstep(0.00899999961, 0.00600000005, se29)), se54));
(sca1 += ((0.00319999992 * se54) * se26));
(sc9c = lerp(sc9c, 0.460000008, se54));
}
}
}
void f_cuoioGente(inout float3 se57, in float se58, in float se59)
{
float3 se5a = _uvRest;
float3 se5b = {0.5, 0.430000007, 0.25};
float se5c = abs(se5a.x);
float se5d = se5a.y;
float se5e = max(0.00039999999, (se58 * 0.000600000028));
float se5f = (se5a.z + 0.00400000019);
if ((se5a.z > 0.0))
{
float se61 = max((se5c - 0.0719999969), (0.845000029 - se5d));
bool s135b = (abs(se61) < 0.0120000001);
if (s135b)
{
(s135b = (se5d < 0.964999974));
}
if (s135b)
{
f_cuciCalzone(se57, (se61 * -1000.0), (se5d + se5a.x), se58, se59);
}
bool s135c = (se61 < 0.0);
if (s135c)
{
(s135c = (se5d < 0.964999974));
}
if (s135c)
{
(sca1 += (0.00120000006 * se59));
}
f_bottoncino(se57, vec2_ctor((se5c - 0.0599999987), (se5d - 0.948000014)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se59);
f_bottoncino(se57, vec2_ctor((se5c - 0.0599999987), (se5d - 0.861999989)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se59);
{ for(int se62 = {0}; (se62 < 2); (se62++))
{
float2 s135d = {0, 0};
if ((se62 == 0))
{
(s135d = vec2_ctor(se5c, (se5d - 0.90200001)));
}
else
{
(s135d = vec2_ctor((se5c - 0.108000003), (se5d - 0.800000012)));
}
float2 se63 = s135d;
float se64 = length(se63);
float se65 = atan_emu(se63.y, se63.x);
float se66 = (se64 - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((se65 * 3.0)))))));
float se67 = (smoothstep(se5e, (-se5e), se66) * (0.720000029 + ((0.280000001 * step(0.5, frac((se64 * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, se58)))));
float2 se68 = vec2_ctor((abs(se63.x) - 0.0379999988), ((se63.y + (0.100000001 * abs(se63.x))) - 0.00400000019));
float se69 = min((abs(se68.y) - 0.00120000006), (length(vec2_ctor((mod_emu((se68.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(se68.y) - 0.00549999997))) - 0.00319999992));
(se67 = max(se67, (smoothstep(se5e, (-se5e), max(se69, (abs(se68.x) - 0.0170000009))) * float_ctor((se62 == 0)))));
(se57 = lerp(se57, se5b, (se67 * 0.850000024)));
(se57 = lerp(se57, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + se5e), (0.00549999997 - se5e), se64)));
(sca1 += ((0.00079999998 * se67) * se59));
}
}
}
if ((se5c > 0.100000001))
{
float se6a = abs(se5f);
bool s135e = (se6a < 0.0120000001);
if (s135e)
{
(s135e = (se5d > 0.560000002));
}
if (s135e)
{
f_cuciCalzone(se57, (se5f * 1000.0), se5d, se58, se59);
}
float se6b = ((se5d - 0.5) / 0.0130000003);
float se6c = ((step(0.0, se6b) * step(se6b, 6.0)) * step(se6a, 0.0109999999));
float se6d = abs((((abs((frac(se6b) - 0.5)) * 2.0) * 0.0109999999) - se6a));
(se57 = lerp(se57, (se5b * 1.10000002), (se6c * smoothstep((0.00139999995 + se5e), (0.00139999995 - se5e), se6d))));
(sca1 += (((0.00079999998 * se6c) * smoothstep(0.00200000009, 0.00079999998, se6d)) * se59));
}
float se6e = smoothstep(0.449999988, 0.800000012, f_onde(((se5a.xy * 14.0) + (se5a.z * 9.0))));
(sc9c = clamp((sc9c - (0.159999996 * se6e)), 0.379999995, 0.949999988));
(se57 *= (0.930000007 + (0.159999996 * se6e)));
}
float3 f_mimeticaGente(in float3 se70, in float3 se71)
{
float3 se72 = _uvRest;
float2 se73 = vec2_ctor(((atan_emu(se72.x, (se72.z + 0.00999999978)) * 0.170000002) + (se72.x * 0.5)), se72.y);
float se74 = (f_onde((se73 * 90.0)) * 0.100000001);
float se75 = (f_onde((se73 * float2(13.0, 19.0))) + se74);
float se76 = (f_onde(((se73 * float2(17.0, 24.0)) + 31.0)) + se74);
float se77 = (f_onde(((se73 * float2(24.0, 33.0)) + 73.0)) + se74);
float3 se78 = se70;
(se78 = lerp(se78, ((se70 * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, se76)));
(se78 = lerp(se78, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, se75)));
return lerp(se78, (se71 * 0.449999988), smoothstep(0.75999999, 0.774999976, se77));
}
void f_divisaGente_int(inout float3 se7a, in int se7b, in float se7c, in float se7d)
{
float3 se7e = _uvRest;
float3 se7f = {0.519999981, 0.550000012, 0.579999983};
float se80 = abs(se7e.x);
float se81 = se7e.y;
float se82 = max(0.00039999999, (se7c * 0.000600000028));
float se83 = ((((se80 - 0.209999993) * 0.694999993) - ((se81 - 1.42799997) * 0.703000009)) + (se7e.z * 0.149000004));
float se84 = (1.0 - smoothstep(2.0, 6.0, se7c));
bool se85 = (_uvUvp.y > 0.644999981);
if ((se7b == 0))
{
float se86 = max((abs((se83 - 0.335000008)) - 0.0520000011), (abs((se7e.z + 0.0120000001)) - 0.075000003));
float se87 = max((abs(((se81 - 1.40499997) + (0.25 * (se80 - 0.100000001)))) - 0.0280000009), (abs((se80 - 0.104999997)) - 0.0500000007));
float s135f = {0};
if (se85)
{
(s135f = (smoothstep(se82, (-se82), se86) * step(se7e.z, 0.0199999996)));
}
else
{
float s1360 = {0};
if ((se7e.z > 0.0))
{
(s1360 = 0.0);
}
else
{
(s1360 = smoothstep(se82, (-se82), se87));
}
(s135f = s1360);
}
float se88 = s135f;
float s1361 = {0};
if (se85)
{
(s1361 = se83);
}
else
{
(s1361 = se81);
}
float se89 = s1361;
float se8a = (abs((frac((se89 * 72.0)) - 0.5)) * 2.0);
(se7a *= (1.0 - (((se88 * se84) * 0.340000004) * smoothstep(0.720000029, 1.0, se8a))));
(sca1 += (((se88 * 0.0013) * (1.0 - (se8a * se8a))) * se7d));
bool s1363 = se85;
if (s1363)
{
(s1363 = (abs(se86) < 0.00999999978));
}
bool s1362 = s1363;
if (s1362)
{
(s1362 = (se7e.z < 0.0199999996));
}
if (s1362)
{
f_cuciCalzone(se7a, ((-se86) * 1000.0), se83, se7c, se7d);
}
bool s1364 = (!se85);
if (s1364)
{
(s1364 = (se7e.z > 0.0));
}
if (s1364)
{
float se8b = max((abs(((se80 - 0.0460000001) - (0.300000012 * (se81 - 1.46200001)))) - 0.00949999969), (abs((se81 - 1.46200001)) - 0.0160000008));
float se8c = smoothstep(se82, (-se82), se8b);
(se7a = lerp(se7a, (se7f * (0.720000029 + ((0.400000006 * step(0.5, frac(((se81 + se80) * 420.0)))) * se84))), se8c));
(sc9d = lerp(sc9d, 0.5, se8c));
(sc9c = lerp(sc9c, 0.349999994, se8c));
(sca1 += ((0.00120000006 * se8c) * se7d));
float2 se8d = vec2_ctor((se7e.x - 0.0879999995), (se81 - 1.31900001));
float se8e = max((abs(se8d.x) - 0.0460000001), (abs(se8d.y) - 0.00850000046));
float se8f = smoothstep(se82, (-se82), se8e);
(se7a = lerp(se7a, (se7a * 0.449999988), se8f));
float se90 = (((step(0.300000012, frac((se8d.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((se8d.x * 150.0)), 2.0)))) * step(abs(se8d.y), 0.00419999985)) * step(abs(se8d.x), 0.0359999985));
(se7a = lerp(se7a, float3(0.660000026, 0.660000026, 0.660000026), (((se8f * se90) * 0.800000012) * se84)));
if ((abs(se8e) < 0.00600000005))
{
f_cuciCalzone(se7a, ((-se8e) * 1000.0), (se8d.x + se8d.y), se7c, se7d);
}
}
}
else
{
float se91 = abs((se81 - 0.335000008));
float se92 = smoothstep((0.0135000004 + se82), (0.0135000004 - se82), se91);
(se7a = lerp(se7a, (se7f * (0.860000014 + ((0.219999999 * step(0.5, frac((((se80 + se7e.z) + se81) * 260.0)))) * se84))), se92));
(sc9c = lerp(sc9c, 0.360000014, se92));
(sc9b *= (1.0 - se92));
if ((abs((se91 - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(se7a, ((0.0135000004 - se91) * 1000.0), (se7e.x + se7e.z), se7c, se7d);
}
}
}
float f_coperto(in float3 se98, in float se99)
{
float se9a = abs(se98.x);
float se9b = (((se9a - 0.209999993) * 0.694999993) - ((se98.y - 1.42799997) * 0.703000009));
float se9c = (((se9a - 0.209999993) * 0.703000009) + ((se98.y - 1.42799997) * 0.694999993));
bool s1365 = (se9b > 0.0149999997);
if (s1365)
{
(s1365 = (se9c > -0.115000002));
}
bool se9d = s1365;
bool s1366 = se9d;
if (s1366)
{
(s1366 = (se98.x < 0.0));
}
if (s1366)
{
return (se9b - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, se99))));
}
if (se9d)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, se99)) - se9b) - 0.0199999996);
}
float se9e = atan_emu(se98.x, (-se98.z));
float se9f = max(0.100000001, length(se98.xz));
float sea0 = smoothstep(0.860000014, 1.0, se99);
float sea1 = ((se98.y - 0.800000012) / 0.720000029);
float sea2 = lerp(0.620000005, 0.0, smoothstep((sea1 - 0.100000001), (sea1 + 0.219999999), (sea0 * 1.25)));
float sea3 = (3.14159989 - sea2);
if ((se9e < 0.0))
{
return ((se9e + lerp(1.35000002, sea3, smoothstep(0.200000003, 0.419999987, se99))) * se9f);
}
return ((lerp(-0.400000006, sea3, smoothstep(0.300000012, 0.839999974, se99)) - se9e) * se9f);
}
void f_copreVia_int_int(in int sea5, in int sea6)
{
if ((_uvPortato > 0.5))
{
bool s1367 = (_uvCopre.y < 0.999000013);
if (s1367)
{
(s1367 = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s1367)
{
discard;
}
return;
}
bool s136f = (_uvCopre.y > 0.00999999978);
if (s136f)
{
(s136f = (_uvCopre.w > 0.5));
}
bool s136e = s136f;
if (s136e)
{
(s136e = (sea6 != 8));
}
bool s136d = s136e;
if (s136d)
{
(s136d = (sea6 != 20));
}
bool s136c = s136d;
if (s136c)
{
(s136c = (sea6 != 6));
}
bool s136b = s136c;
if (s136b)
{
(s136b = (sea5 != 3));
}
bool s136a = s136b;
if (s136a)
{
(s136a = (sea5 != 12));
}
bool s1369 = s136a;
if (s1369)
{
bool s1370 = (_uvChi.x > 24.5);
if (s1370)
{
(s1370 = (_uvChi.x < 44.5));
}
(s1369 = (!s1370));
}
bool s1368 = s1369;
if (s1368)
{
bool s1371 = (_uvChi.x > 44.5);
if (s1371)
{
(s1371 = (_uvChi.x < 49.5));
}
(s1368 = (!s1371));
}
if (s1368)
{
float sea7 = abs(_uvRest.x);
float sea8 = (((sea7 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float sea9 = (((sea7 - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s1372 = (sea8 > 0.0149999997);
if (s1372)
{
(s1372 = (sea9 > -0.115000002));
}
bool seaa = s1372;
bool s1374 = {0};
if (seaa)
{
(s1374 = (sea8 < 0.460000008));
}
else
{
bool s1375 = (_uvRest.y > 0.899999976);
if (s1375)
{
bool s1376 = (_uvRest.y < 1.42499995);
if ((!s1376))
{
bool s1377 = (sea7 > 0.104999997);
if (s1377)
{
(s1377 = (_uvRest.y < 1.52999997));
}
(s1376 = s1377);
}
(s1375 = s1376);
}
(s1374 = s1375);
}
bool s1373 = s1374;
if (s1373)
{
(s1373 = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s1373)
{
discard;
}
}
bool s137a = (_uvEsce > (max(0.0, (0.699999988 - _uvCopre.x)) * 0.150000006));
if (s137a)
{
(s137a = (_uvCopre.x > 0.449999988));
}
bool s1379 = s137a;
if (s1379)
{
bool s137b = (sea6 == 20);
if ((!s137b))
{
bool s137c = (_uvChi.x > 34.5);
if (s137c)
{
(s137c = (_uvChi.x < 39.5));
}
(s137b = s137c);
}
(s1379 = s137b);
}
bool s1378 = s1379;
if (s1378)
{
(s1378 = (_uvRest.y > 1.5));
}
if (s1378)
{
discard;
}
bool s1380 = (_uvCopre.x > 0.819999993);
if (s1380)
{
(s1380 = (sea6 == 20));
}
bool s137f = s1380;
if (s137f)
{
(s137f = (_uvChi.x < 9.5));
}
bool s137e = s137f;
if (s137e)
{
(s137e = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s137d = s137e;
if (s137d)
{
(s137d = (_uvRest.y > 1.39999998));
}
if (s137d)
{
discard;
}
}
float f_rumore3(in float3 seac)
{
float3 sead = floor(seac);
float3 seae = (seac - sead);
(seae = ((seae * seae) * (3.0 - (2.0 * seae))));
int3 seaf = (ivec3_ctor(sead) & 31);
float4 seb0 = lerp(gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((seaf.x + (seaf.z * 32)), (seaf.y + 1152)), 0), gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((seaf.x + (((seaf.z + 1) & 31) * 32)), (seaf.y + 1152)), 0), seae.z);
float2 seb1 = lerp(seb0.xz, seb0.yw, seae.x);
return lerp(seb1.x, seb1.y, seae.y);
}
float f_cas3(in float3 seb3)
{
(seb3 = frac((seb3 * float3(0.103100002, 0.103, 0.0973000005))));
(seb3 += dot(seb3, (seb3.yxz + 33.3300018)));
return frac(((seb3.x + seb3.y) * seb3.z));
}
float f_grumi(in float3 seb5)
{
return f_rumore3(seb5);
}
float f_fiocco(in float3 seb7, in float seb8)
{
float3 seb9 = floor(seb7);
float3 seba = (frac(seb7) - 0.5);
float sebb = f_cas3((seb9 + 7.0));
float3 sebc = ((vec3_ctor(f_cas3((seb9 + 11.0)), f_cas3((seb9 + 23.0)), f_cas3((seb9 + 37.0))) - 0.5) * 0.5);
float s1381 = {0};
if ((sebb < seb8))
{
(s1381 = smoothstep((0.119999997 + ((0.25999999 * sebb) / max(seb8, 0.00999999978))), 0.0599999987, length((seba - sebc))));
}
else
{
(s1381 = 0.0);
}
return s1381;
}
float f_versoPolso()
{
return smoothstep(0.0949999988, 0.0469999984, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))));
}
float4 f_tinta(in float sebf)
{
float4 sec0 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + sebf) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(sec0.xyz = pow(sec0.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return sec0;
}
float4 f_cella_int(in int sec2)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sec2, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 sec4)
{
float sec5 = (abs(sec4.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - sec4.y)) / 0.800000012)));
float sec6 = ((sec4.y - (0.289999992 * sec5)) + ((0.159999996 * sec4.z) * sign(sec4.x)));
float sec7 = ((sec4.y - (0.439999998 * sec5)) + (0.150000006 * sec4.z));
float sec8 = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((sec6 - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((sec6 - 0.259000003))))));
float sec9 = smoothstep(-0.0599999987, 0.0799999982, sec5);
return (((smoothstep(0.140000001, 0.180000007, sec4.y) * sec8) + ((0.00219999999 * sec9) * (1.0 - smoothstep(0.0, 0.0820000023, abs((sec7 - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sec9))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((sec4.y + (0.430000007 * sec5)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 secb)
{
float secc = abs(secb.x);
float s1382 = {0};
if ((secb.x < 0.0))
{
(s1382 = -1.0);
}
else
{
(s1382 = 1.0);
}
float secd = s1382;
float sece = (f_storto((secb * 0.800000012)) + (0.349999994 * secd));
float3 secf = (vec3_ctor(secc, secb.yz) - float3(0.209999993, 1.42799997, 0.0));
float sed0 = dot(secf, float3(0.694999993, -0.703000009, 0.149000004));
float sed1 = smoothstep(0.165000007, 0.234999999, (secc - (max(0.0, (secb.y - 1.39999998)) * 0.5)));
float s1383 = {0};
if ((secb.z > 0.0))
{
(s1383 = 1.0);
}
else
{
(s1383 = -0.699999988);
}
float sed2 = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, secb.y)) * smoothstep(1.24000001, 1.08000004, secb.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, secc)))) * f_cresta((((secb.y + ((0.180000007 * secc) * s1383)) / 0.0719999969) + (0.449999988 * sece))));
float sed3 = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sed0)) * smoothstep(0.5, 0.439999998, sed0)) * f_cresta((((sed0 + (0.0299999993 * sin((atan_emu(secf.z, (secf.x + secf.y)) + secd)))) / 0.0659999996) + (0.400000006 * sece))));
return lerp(sed2, sed3, sed1);
}
float f_viva_int(in int sed5, in float sed6)
{
int s1384 = {0};
if ((_uvRest.x < 0.0))
{
(s1384 = 1);
}
else
{
(s1384 = 0);
}
int sed7 = s1384;
float3 sed8 = _uvRest;
bool sed9 = (sed5 == 3);
float seda = abs(sed8.x);
float sedb = {0.0};
int s1385 = {0};
if (sed9)
{
(s1385 = 212);
}
else
{
(s1385 = 196);
}
float4 sedc = f_cella_int((s1385 + sed7));
int s1386 = {0};
if (sed9)
{
(s1386 = 194);
}
else
{
(s1386 = 192);
}
float4 sedd = f_cella_int((s1386 + sed7));
bool s1387 = sed9;
if ((!s1387))
{
(s1387 = (seda > 0.25));
}
if (s1387)
{
int s1388 = {0};
if (sed9)
{
(s1388 = 210);
}
else
{
(s1388 = 208);
}
float s1389 = {0};
if (sed9)
{
(s1389 = 0.0799999982);
}
else
{
(s1389 = 0.0579999983);
}
float s138a = {0};
if (sed9)
{
(s138a = 1.0);
}
else
{
(s138a = smoothstep(0.25, 0.289999992, seda));
}
(sedb = (f_pSnodo(sed8, sedd.xyz, normalize((sedd.xyz - sedc.xyz)), f_cella_int((s1388 + sed7)).xyz, sedd.w, s1389, sed6) * s138a));
}
if (sed9)
{
float s138b = {0};
bool s138c = (_uvChi.x > 24.5);
if (s138c)
{
(s138c = (_uvChi.x < 29.5));
}
if (s138c)
{
(s138b = f_pGamba_float4(sed8, vec4_ctor(sedd.xyz, (sedd.w * (1.0 - (0.850000024 * smoothstep(10.0, 14.0, length(_uvViewPosition)))))), sed6));
}
else
{
(s138b = 0.0);
}
(sedb += ((f_pAnca_float4(sed8, sedc, sed6) * smoothstep(0.860000014, 0.800000012, sed8.y)) + s138b));
}
else
{
if ((seda < 0.340000004))
{
(sedb += ((f_pSpalla_float4(sed8, sedc, sed6) * smoothstep(0.340000004, 0.289999992, seda)) + (f_pVita_float4(sed8, f_cella_int(214), sed6) * smoothstep(0.239999995, 0.200000003, seda))));
}
}
return sedb;
}
float4 f_grezza(in float sedf)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((sedf + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 see1)
{
return pow(see1.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 see3)
{
float3 see4 = frac((vec3_ctor(see3.xyx) * 0.103100002));
(see4 += dot(see4, (see4.yzx + 33.3300018)));
return frac(((see4.x + see4.y) * see4.z));
}
float f_onde(in float2 see6)
{
float2 see7 = floor(see6);
float2 see8 = (see6 - see7);
(see8 = ((see8 * see8) * (3.0 - (2.0 * see8))));
float4 see9 = gl_texture2DFetch(_uscritte, ((ivec2_ctor(see7) & 511) + int2(0, 1536)), 0);
float2 seea = lerp(see9.xz, see9.yw, see8.x);
return lerp(seea.x, seea.y, see8.y);
}
float f_norve(in float2 seec)
{
float2 seed = floor((abs((frac(seec) - 0.5)) * 17.0));
float seee = (seed.x + seed.y);
float seef = (((step(seee, 7.5) * step(0.5, abs((seed.x - seed.y)))) * step(1.5, abs((seee - 4.0)))) + step(seee, 0.5));
return clamp((seef + (step(abs((seee - 8.0)), 0.400000006) * step(seed.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int sef1, in float2 sef2, in float2 sef3, in float sef4)
{
float2 sef5 = (((sef2 - sef3) / vec2_ctor(sef4, (sef4 * 0.125))) + 0.5);
float2 sef6 = vec2_ctor(((sef5.x + float_ctor_int((sef1 % 2))) * 0.5), (1.0 - (((float_ctor_int((sef1 / 2)) + 1.0) - sef5.y) / 16.0)));
(sef6.y *= 0.5);
float2 sef7 = (float2(0.5, 0.03125) * (1.0 - _uuPassoStampa));
float2 sef8 = gl_texture2DGrad(_uscritte, sef6, (ddx(sef5) * sef7), (ddy(sef5) * sef7)).xy;
float2 s138d = {0, 0};
bool s1390 = (sef5.x < 0.0);
if ((!s1390))
{
(s1390 = (sef5.x > 1.0));
}
bool s138f = s1390;
if ((!s138f))
{
(s138f = (sef5.y < 0.0299999993));
}
bool s138e = s138f;
if ((!s138e))
{
(s138e = (sef5.y > 0.970000029));
}
if (s138e)
{
(s138d = float2(0.0, 0.0));
}
else
{
(s138d = sef8);
}
return s138d;
}
float3 f_fibraCapelli(in float sefa, in float sefb, in float sefc, in float sefd, in float sefe, in float seff)
{
float sf00 = (sefc * 2.39996004);
float sf01 = sin((sf00 + (sefb * (5.30000019 + (3.9000001 * sefe)))));
float sf02 = (((sefa * seff) * (1.60000002 + (frac((sefc * 0.617999971)) * 0.600000024))) + (sf01 * 0.340000004));
float sf03 = fwidth(sf02);
float sf04 = (sefd * (1.0 - smoothstep(0.180000007, 0.639999986, sf03)));
if ((sf04 < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sf05 = (1.0 - smoothstep(0.064000003, 0.239999995, sf03));
float sf06 = ((sf02 * 6.28318501) + sf00);
float sf07 = sin(sf06);
float sf08 = sin(((2.71000004 * sf06) + (sefb * 2.5999999)));
float sf09 = (((sf07 * 0.209999993) + ((sf05 * 0.104999997) * sf08)) * sf04);
return vec3_ctor((1.0 + sf09), (sf04 * ((0.239999995 * cos(sf06)) + ((sf05 * 0.0900000036) * sf08))), (sf04 * ((0.270000011 * sf01) + (0.159999996 * sf07))));
}
float3 f_irideGente(in float3 sf0b, in float3 sf0c, in float2 sf0d, in float sf0e, in float sf0f)
{
float2 sf10 = (sf0d - float2(0.262699991, 0.932200015));
float sf11 = length(sf10);
float sf12 = dot(sf0b, float3(0.330000013, 0.330000013, 0.330000013));
float sf13 = (1.0 - smoothstep(1.70000005, 5.0, sf0e));
float3 sf14 = (lerp(vec3_ctor(dot(sf0c, float3(0.300000012, 0.550000012, 0.150000006))), sf0c, 0.860000014) * ((sf12 * 3.0) + 0.0700000003));
float sf15 = max(length(fwidth(sf10)), 9.99999975e-05);
bool s1391 = (sf13 > 0.00999999978);
if (s1391)
{
(s1391 = (sf11 < 0.0219999999));
}
if (s1391)
{
float sf16 = (0.5 + (0.5 * clamp((sf10.y * 53.0), -1.0, 1.0)));
float sf17 = (1.0 - smoothstep(0.000449999992, 0.0027999999, sf15));
float sf18 = atan_emu(sf10.y, (sf10.x + 9.99999997e-07));
float sf19 = ((sf18 * 41.0) + (2.0 * sin(((11.0 * sf18) + (sf11 * 360.0)))));
float sf1a = ((0.189999998 * sin(sf19)) + (0.109999999 * sin(((65.0 * sf18) + (sf11 * 437.0)))));
float sf1b = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sf11 - 0.0109999999) + (0.0013 * sin((sf18 * 14.0)))))));
(sf14 *= (1.0 + (sf13 * (((sf16 - 0.5) * 0.340000004) + (sf17 * (sf1a + (0.109999999 * sf1b)))))));
}
float sf1c = smoothstep(0.0219999999, 0.0599999987, abs(sf10.x));
float3 sf1d = (sf0b * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sf1c));
(sf0b = lerp(sf1d, sf14, (1.0 - smoothstep(0.0175000001, 0.0205000006, sf11))));
(sf0b = lerp(sf0b, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sf11))));
(sf0b *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sf11) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sf11)))));
(sf0b *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sf10.y)) * lerp(1.0, 0.720000029, sf1c)));
return (sf0b * (1.0 - ((0.270000011 * sf13) * smoothstep(0.129999995, 0.5, sf0f))));
}
void f_arcoGente(in float2 sf1f, in float sf20, in float sf21, in float sf22, inout float sf23, inout float sf24, inout float sf25)
{
float2 sf26 = (vec2_ctor(abs((sf1f.x - 0.5)), sf1f.y) * 1024.0);
float sf27 = max(fwidth(sf26.x), fwidth(sf26.y));
bool s1393 = (sf26.y < 192.0);
if ((!s1393))
{
(s1393 = (sf26.y > 338.0));
}
bool s1392 = s1393;
if ((!s1392))
{
(s1392 = (sf26.x > 153.0));
}
if (s1392)
{
return;
}
float sf28 = ((1.0 - smoothstep(1.39999998, 4.30000019, sf22)) * (1.0 - smoothstep(1.20000005, 4.0, sf27)));
if ((sf28 < 0.00100000005))
{
return;
}
float sf29 = (smoothstep(13.0, 38.0, sf26.x) * (1.0 - smoothstep(95.0, 126.0, sf26.x)));
float sf2a = (sf26.x - 71.0);
float sf2b = ((sf26.y - 253.0) - ((0.00600000005 * sf2a) * sf2a));
float sf2c = ((1.0 - smoothstep(2.0, 10.0, abs(sf2b))) * sf29);
float sf2d = ((sf26.y - 274.0) - ((0.00999999978 * sf2a) * sf2a));
float sf2e = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sf2d))) * sf29);
float sf2f = smoothstep(0.25, 4.0, abs(sf20));
float sf30 = (sf26.x - 109.0);
float sf31 = (smoothstep(95.0, 114.0, sf26.x) * (1.0 - smoothstep(119.0, 150.0, sf26.x)));
float sf32 = (sf26.y - 296.0);
float sf33 = (sf31 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sf32 - (0.439999998 * sf30))), abs(((sf32 + (0.239999995 * sf30)) + 5.0))))));
float sf34 = ((((1.0 - smoothstep(1.0, 4.0, abs(((sf26.x - 10.0) - ((sf26.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sf26.y)) * (1.0 - smoothstep(247.0, 266.0, sf26.y))) * smoothstep(0.100000001, 2.0, (-sf20)));
float sf35 = (((0.550000012 * sf2e) + (sf33 * ((0.360000014 * sf21) + (0.639999986 * sf2f)))) + (sf34 * 0.819999993));
(sf23 += (sf28 * ((0.000319999992 * sf2c) - (0.000239999994 * sf35))));
(sf24 += (sf28 * ((0.0759999976 * sf2c) - (0.0340000018 * sf2e))));
(sf25 *= (1.0 - ((0.0799999982 * sf28) * sf35)));
}
float f_peli(in float2 sf38, in float sf39)
{
float2 sf3a = floor(sf38);
float2 sf3b = frac(sf38);
float sf3c = {0.0};
{ for(int sf3d = {-1}; (sf3d < 2); (sf3d++))
{
{ for(int sf3e = {-1}; (sf3e < 1); (sf3e++))
{
float2 sf3f = vec2_ctor(float_ctor_int(sf3d), float_ctor_int(sf3e));
float2 sf40 = (sf3a + sf3f);
if ((f_caso((sf40 + 3.0)) > sf39))
{
continue;
}
float2 sf41 = ((sf3b - sf3f) - vec2_ctor(f_caso(sf40), (f_caso((sf40 + 17.0)) * 0.600000024)));
float sf42 = sf41.y;
bool s1394 = (sf42 < 0.0);
if ((!s1394))
{
(s1394 = ((sf42 > 1.10000002) + false));
}
if (s1394)
{
continue;
}
float sf43 = ((f_caso((sf40 + 31.0)) - 0.5) * 0.899999976);
(sf3c = (max(sf3c, smoothstep((0.100000001 * (1.14999998 - sf42)), (0.0299999993 * (1.14999998 - sf42)), abs((sf41.x - ((sf43 * sf42) * sf42))))) + 0.0));
}
}
}
}
return sf3c;
}
float f_segmento(in float2 sf45, in float2 sf46, in float2 sf47)
{
float2 sf48 = (sf45 - sf46);
float2 sf49 = (sf47 - sf46);
return length((sf48 - (sf49 * clamp((dot(sf48, sf49) / dot(sf49, sf49)), 0.0, 1.0))));
}
float3 f_grana(in float2 sf4b)
{
float2 sf4c = ((sf4b * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sf4d = ddx(sf4b);
float2 sf4e = ddy(sf4b);
float2 sf4f = abs(((frac(sf4c) * 2.0) - 1.0));
float3 sf50 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf4f.x)), (0.0199999996 + (0.129999995 * sf4f.y)), 0.0), (sf4d * float2(1.44000006, 1.20000005)), (sf4e * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sf4c = ((sf4b * float2(2.0999999, 11.0)) + 0.370000005));
(sf4f = abs(((frac(sf4c) * 2.0) - 1.0)));
float3 sf51 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf4f.x)), (0.0199999996 + (0.129999995 * sf4f.y)), 1.0), (sf4d * float2(3.79999995, 2.9000001)), (sf4e * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sf50, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sf51, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sf53, in float sf54)
{
float3 sf55 = _uvRest;
float sf56 = (_uvUvp.x * 0.0500000007);
float4 sf58 = f_grezza(50.0);
float3 sf59 = f_lin_float4(sf58);
float3 sf5a = f_lin_float4(f_grezza(51.0));
bool s1395 = (sf55.y > 1.33500004);
if ((!s1395))
{
bool s1396 = (sf55.z < 0.0);
if (s1396)
{
(s1396 = (sf55.y > 1.26400006));
}
(s1395 = s1396);
}
bool sf5b = s1395;
if (sf5b)
{
(sf56 = min(sf56, 0.00300000003));
}
float s1397 = {0};
if ((sf55.y < 1.10000002))
{
(s1397 = (atan_emu(sf55.x, sf55.z) * 0.150000006));
}
else
{
(s1397 = (atan_emu(sf55.x, sf55.z) * 0.135000005));
}
float sf5c = s1397;
float sf5d = (sf55.y + (0.00109999999 * sin(((sf55.x * 60.0) + 1.0))));
float sf5e = (max(fwidth(sf5c), fwidth(sf5d)) * 1000.0);
float sf5f = ((abs((frac((sf5d / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sf60 = max(fwidth(sf5d), 0.000199999995);
float s1398 = {0};
if (sf5b)
{
(s1398 = 0.0);
}
else
{
(s1398 = 1.0);
}
float sf61 = ((smoothstep((-sf60), sf60, sf5f) * step(0.5, sf58.w)) * s1398);
(sf53 = lerp(sf59, sf5a, sf61));
float sf62 = (1.0 - smoothstep(0.349999994, 1.10000002, sf5e));
float sf63 = ((sin(((sf5c * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sf64 = ((sin((((sf5d * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sf5c * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sf53 *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sf63)) + (0.0500000007 * sf64)), sf62));
(sca1 += (((sf63 * 9.99999975e-05) + (sf64 * 3.9999999e-05)) * sf62));
float sf65 = max(fwidth(sf56), 0.000119999997);
float s1399 = {0};
if (sf5b)
{
(s1399 = 0.0);
}
else
{
(s1399 = 1.0);
}
float sf66 = (smoothstep((0.00680000009 + sf65), (0.00680000009 - sf65), sf56) * s1399);
(sf53 = lerp(sf53, (sf59 * 0.939999998), sf66));
float s139a = {0};
if (sf5b)
{
(s139a = 0.0);
}
else
{
(s139a = 1.0);
}
(sca1 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sf56)) * s139a));
float sf67 = (1.0 - smoothstep(0.000199999995, 0.000699999975, fwidth(sf56)));
float sf68 = (step(0.319999993, frac((((sf5c + sf5d) * 1000.0) / 2.5999999))) * sf67);
if ((!sf5b))
{
float sf69 = smoothstep(0.000380000012, 0.000180000003, abs((sf56 - 0.00520000001)));
float sf6a = smoothstep(0.000380000012, 0.000180000003, abs((sf56 - 0.00359999994)));
(sf53 = lerp(sf53, min(float3(1.0, 1.0, 1.0), ((sf59 * 1.25) + 0.0299999993)), ((max(sf69, sf6a) * sf68) * 0.800000012)));
(sca1 -= ((max(sf69, sf6a) * 0.000159999996) * sf67));
(sf53 *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sf56 - 0.00700000022))))));
}
float s139b = {0};
if (sf5b)
{
(s139b = 0.0);
}
else
{
(s139b = 1.0);
}
float sf6b = (((f_onde(vec2_ctor((sf5c * 34.0), (sf5d * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sf56)) * s139b);
(sca1 += (sf6b * 0.000699999975));
(sf53 *= (1.0 + (sf6b * 0.100000001)));
float4 sf6c = f_grezza(54.0);
(sc9c = lerp(0.620000005, 0.400000006, sf6c.x));
(sf53 *= (1.0 - (0.159999996 * sf6c.x)));
(sc9e = 1.0);
(sc9b = 1.0);
(sc9f = 0.119999997);
}
void f_pelleNuda(inout float3 sf6e, in float sf6f)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sf6e, sf6f);
return;
}
float4 sf70 = f_grezza(54.0);
bool sf71 = (sf70.w > 0.5);
float3 sf72 = _uvRest;
float sf73 = abs(sf72.x);
float sf74 = (1.0 - smoothstep(3.0, 7.0, sf6f));
float s139c = {0};
if ((sf72.x < 0.0))
{
(s139c = -1.0);
}
else
{
(s139c = 1.0);
}
float sf75 = s139c;
bool s139d = ((sf73 - (max(0.0, (sf72.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s139d)
{
(s139d = (sf72.y > 0.949999988));
}
bool sf76 = s139d;
float3 sf77 = (vec3_ctor(sf73, sf72.y, sf72.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sf78 = (vec3_ctor(sf73, sf72.y, sf72.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sf79 = {0.720000029, -0.693000019, 0.0219999999};
float3 sf7a = {0.633000016, -0.680000007, 0.370000005};
float sf7b = min(0.28580001, dot(sf77, sf79));
float sf7c = max(0.0, dot(sf78, sf7a));
float3 sf7d = (sf77 - (sf79 * sf7b));
(sf78 -= (sf7a * sf7c));
if ((dot(sf78, sf78) < dot(sf7d, sf7d)))
{
(sf7d = sf78);
(sf7b = (0.28580001 + sf7c));
}
float sf7e = atan_emu(dot(sf7d, float3(0.711000025, 0.703000009, 0.0)), sf7d.z);
float2 s139e = {0, 0};
if (sf76)
{
(s139e = vec2_ctor((sf7e * 0.0450000018), sf7b));
}
else
{
float2 s139f = {0, 0};
if ((sf72.y < 0.800000012))
{
(s139f = vec2_ctor((atan_emu((sf73 - 0.100000001), sf72.z) * 0.0599999987), sf72.y));
}
else
{
(s139f = vec2_ctor((atan_emu(sf72.x, sf72.z) * 0.159999996), sf72.y));
}
(s139e = s139f);
}
float2 sf7f = s139e;
float s13a0 = {0};
if (sf76)
{
(s13a0 = smoothstep(0.547999978, 0.469999999, sf7b));
}
else
{
(s13a0 = 1.0);
}
float s13a1 = {0};
bool s13a2 = (sf72.y > 1.39999998);
if (s13a2)
{
(s13a2 = (!sf76));
}
if (s13a2)
{
(s13a1 = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sf72.z)) * 0.340000004)) - sf72.y)));
}
else
{
(s13a1 = 1.0);
}
float sf80 = (s13a0 * s13a1);
float3 sf81 = sf6e;
float sf82 = f_onde(((sf72.xy * 21.0) + (sf72.z * 17.0)));
float sf83 = f_onde(((sf7f * 260.0) + 3.0));
float sf84 = (f_onde(((sf72.xy * 95.0) + (sf72.z * 60.0))) - 0.5);
(sf6e *= (1.0 + (sf84 * float3(0.0500000007, 0.109999999, 0.109999999))));
(sf6e *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sf82));
(sf6e *= (0.985000014 + (0.0299999993 * sf83)));
float sf85 = {0.0};
if (sf76)
{
float s148c = (((sf7b - 0.287999988) + (0.0199999996 * (sf82 - 0.5))) / 0.0260000005);
(sf85 = (((0.800000012 * exp((-(s148c * s148c)))) * smoothstep(-0.200000003, -0.949999988, cos(sf7e))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sf7b))));
}
else
{
if ((sf72.y < 0.800000012))
{
float s148d = ((sf72.y - 0.5) / 0.0350000001);
(sf85 = (exp((-(s148d * s148d))) * smoothstep(0.0, 0.0599999987, sf72.z)));
}
else
{
float s148e = ((sf72.y - 1.44000006) / 0.0350000001);
(sf85 = (((0.550000012 * exp((-(s148e * s148e)))) * smoothstep(0.0, 0.0500000007, sf72.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sf73)) * smoothstep(1.39999998, 1.46000004, sf72.y))));
}
}
(sf6e = lerp(sf6e, (sf6e * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sf85 * sf80), 0.0, 1.0) * 0.550000012)));
{
float sf86 = (smoothstep(0.170000002, 0.25, (sf73 - (max(0.0, (sf72.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sf72.y));
float sf87 = lerp(sf72.x, (sf75 * (sf73 - 0.100000001)), smoothstep(0.879999995, 0.720000029, sf72.y));
float sf88 = smoothstep(0.349999994, 0.649999976, (abs(sf72.z) / ((abs(sf72.z) + (abs(sf87) * 0.75)) + 9.99999975e-05)));
float sf89 = dot(sf7d, float3(0.711000025, 0.703000009, 0.0));
float sf8a = smoothstep(0.349999994, 0.649999976, (abs(sf89) / ((abs(sf89) + abs(sf7d.z)) + 9.99999975e-05)));
float3 sf8b = {1.0, 1.0, 1.0};
if ((sf86 < 0.995000005))
{
(sf8b = lerp(f_grana(vec2_ctor(((sf72.z * 1.01999998) + 3.0), sf72.y)), f_grana(vec2_ctor(sf72.x, sf72.y)), sf88));
}
if ((sf86 > 0.00499999989))
{
(sf8b = lerp(sf8b, lerp(f_grana(vec2_ctor((sf89 + 1.70000005), sf7b)), f_grana(vec2_ctor((sf7d.z + 0.600000024), sf7b)), sf8a), sf86));
}
{
float3 sf8c = cross(ddx(sf72), ddy(sf72));
float sf8d = (smoothstep(0.620000005, 0.860000014, (abs(sf8c.y) / max(length(sf8c), 9.99999972e-10))) * step(1.36000001, sf72.y));
if ((sf8d > 0.00999999978))
{
(sf8b = lerp(sf8b, f_grana(vec2_ctor((sf72.x + 5.0), sf72.z)), sf8d));
}
}
(sf6e *= lerp(float3(1.0, 1.0, 1.0), sf8b, sf80));
}
float s13a3 = {0};
if ((_uvCav > -5.0))
{
(s13a3 = _uvCav);
}
else
{
(s13a3 = 0.0);
}
float sf8e = (s13a3 * sf80);
(sc9e = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sf8e))));
(sf6e = lerp(sf6e, (sf6e * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sf8e) * 0.5)));
(sc9c = (0.560000002 + (0.0799999982 * sf82)));
bool s13a5 = (!sf76);
if (s13a5)
{
(s13a5 = (sf72.y > 0.949999988));
}
bool s13a4 = s13a5;
if (s13a4)
{
(s13a4 = (sf72.z > 0.0));
}
bool sf8f = s13a4;
if (sf8f)
{
float2 sf90 = vec2_ctor(sf72.x, (sf72.y - 1.06200004));
float sf91 = length((sf90 * float2(1.25, 0.800000012)));
float sf92 = (smoothstep(0.00850000046, 0.00200000009, length(((sf90 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sf91));
(sca1 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sf91)));
(sca1 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sf91 - 0.0104999999)))) * step(1.06200004, sf72.y)));
(sf6e *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sf92 * 0.800000012)));
(sc9e *= (1.0 - (0.449999988 * sf92)));
}
bool s13a6 = (sf8f && sf71);
if (s13a6)
{
(s13a6 = (sf70.y < 0.5));
}
if (s13a6)
{
float sf93 = length(vec2_ctor((sf73 - 0.0979999974), (sf72.y - 1.29299998)));
float sf94 = (sf93 + (0.00159999996 * (f_onde((sf72.xy * 900.0)) - 0.5)));
(sf6e = lerp(sf6e, (sf6e * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sf94) * 0.800000012)));
(sca1 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sf93)));
}
if ((sf74 > 0.00999999978))
{
float2 sf95 = (sf7f * 1150.0);
float sf96 = (1.0 - smoothstep(0.349999994, 1.0, max(fwidth(sf95.x), fwidth(sf95.y))));
if ((sf96 > 0.00999999978))
{
float2 sf97 = floor(sf95);
float2 sf98 = ((frac(sf95) - 0.5) - ((vec2_ctor(f_caso(sf97), f_caso((sf97 + 5.0))) - 0.5) * 0.600000024));
float sf99 = (smoothstep(0.360000014, 0.0500000007, length(sf98)) * (0.300000012 + (0.699999988 * f_caso((sf97 + 11.0)))));
(sca1 -= ((sf99 * 4.99999987e-05) * sf96));
(sf6e *= (1.0 - ((0.100000001 * sf99) * sf96)));
(sca1 += (((f_onde((sf7f * 1900.0)) - 0.5) * 5.99999985e-05) * sf96));
}
{
float2 sf9a = (sf7f * 62.0);
float2 sf9b = floor(sf9a);
float2 sf9c = ((frac(sf9a) - 0.5) - ((vec2_ctor(f_caso((sf9b + 2.0)), f_caso((sf9b + 8.0))) - 0.5) * 0.699999988));
float sf9d = (step(0.930000007, f_caso((sf9b + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sf9c) * (1.20000005 + f_caso((sf9b + 4.0))))));
(sf6e = lerp(sf6e, (sf6e * float3(0.419999987, 0.300000012, 0.25999999)), (((sf9d * sf74) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, (fwidth(sf9a.x) * 4.0))))));
float2 sf9e = (sf7f * 210.0);
float2 sf9f = floor(sf9e);
float2 sfa0 = ((frac(sf9e) - 0.5) - ((vec2_ctor(f_caso((sf9f + 2.0)), f_caso((sf9f + 8.0))) - 0.5) * 0.600000024));
float s13a7 = {0};
bool s13a8 = sf76;
if ((!s13a8))
{
(s13a8 = (sf72.y > 1.29999995));
}
if (s13a8)
{
(s13a7 = 1.0);
}
else
{
(s13a7 = 0.200000003);
}
float sfa1 = (((step(0.800000012, f_caso((sf9f + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sfa0))) * smoothstep(0.5, 0.75, f_onde(((sf72.xy * 13.0) + 4.0)))) * s13a7);
(sf6e = lerp(sf6e, (sf6e * float3(0.779999971, 0.600000024, 0.519999981)), ((sfa1 * sf74) * 0.550000012)));
}
bool s13a9 = sf71;
if (s13a9)
{
(s13a9 = (sf70.z > 0.0199999996));
}
if (s13a9)
{
float sfa2 = {0.0};
float2 sfa3 = sf7f;
if (sf76)
{
(sfa2 = ((smoothstep(0.239999995, 0.360000014, sf7b) * (0.550000012 + (0.449999988 * cos((sf7e - 0.800000012))))) * 0.800000012));
(sfa3 = vec2_ctor((sf7f.x + (sf7f.y * 0.349999994)), sf7f.y));
}
else
{
if ((sf72.y < 0.800000012))
{
(sfa2 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sf72.y)));
(sfa3 = vec2_ctor(((sf7f.x + (0.00999999978 * f_onde((sf72.xy * 38.0)))) + ((sf7f.y * 0.219999999) * sf75)), ((-sf7f.y) * 1.25)));
}
else
{
if ((sf72.z > 0.0))
{
float s148f = ((sf72.y - 1.32500005) / 0.0500000007);
(sfa2 = (((exp((-(s148f * s148f))) * smoothstep(0.135000005, 0.0299999993, sf73)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sf73)) * smoothstep(1.24000001, 1.14999998, sf72.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sf73)) * smoothstep(1.05999994, 0.99000001, sf72.y))));
(sfa3 = vec2_ctor(((sf7f.x * 1.0) + ((sf75 * (sf72.y - 1.33000004)) * 0.5)), (-sf72.y)));
}
}
}
(sfa2 *= sf70.z);
float2 sfa4 = (sfa3 * float2(560.0, 105.0));
float sfa5 = (1.0 - smoothstep(0.219999999, 0.649999976, fwidth(sfa4.x)));
float sfa6 = max(f_peli(sfa4, (sfa2 * 0.850000024)), f_peli(((sfa4 * 1.23000002) + 40.0), (sfa2 * 0.600000024)));
float3 sfa7 = (f_tinta(5.0).xyz * 0.550000012);
float s13aa = {0};
if ((sf72.y < 0.800000012))
{
(s13aa = 0.400000006);
}
else
{
(s13aa = 0.519999981);
}
(sf6e = lerp(sf6e, sfa7, (((sfa6 * s13aa) * sfa5) * sf74)));
(sf6e = lerp(sf6e, lerp(sfa7, sf6e, 0.550000012), ((sfa2 * 0.159999996) * smoothstep(1.39999998, 3.0, sf6f))));
(sca1 += ((sfa6 * 9.99999975e-05) * sfa5));
(sc9c += ((0.100000001 * sfa6) * sfa5));
}
}
if (sf76)
{
(sf6e = lerp(sf81, sf6e, sf80));
(sc9c = lerp(0.550000012, sc9c, sf80));
(sc9e = lerp(1.0, sc9e, sf80));
(sca1 *= sf80);
}
bool s13ac = sf71;
if (s13ac)
{
(s13ac = (sf70.y > 0.5));
}
bool s13ab = s13ac;
if (s13ab)
{
(s13ab = (!sf76));
}
if (s13ab)
{
float sfa8 = {1.0};
float sfa9 = smoothstep(-0.0299999993, 0.0299999993, sf72.z);
float2 sfaa = vec2_ctor(sf73, sf72.y);
if ((sf72.z > 0.0))
{
float sfab = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sf73))) - sf72.y), (sf72.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sf73))) - (0.419999987 * max(0.0, (sf73 - 0.109999999)))))), -1.0);
(sfa8 = lerp(max((1.22599995 - sf72.y), (sf72.y - 1.26199996)), sfab, ((sfa9 * 2.0) - 1.0)));
}
else
{
(sfa8 = max((1.22599995 - sf72.y), (sf72.y - 1.26199996)));
}
bool s13ad = (sf72.y > 1.25999999);
if (s13ad)
{
(s13ad = (_uvCav < -5.0));
}
if (s13ad)
{
float2 s13ae = {0, 0};
if ((sf72.z > 0.0))
{
(s13ae = float2(0.0979999974, 1.32500005));
}
else
{
(s13ae = float2(0.100000001, 1.26199996));
}
(sfa8 = min(sfa8, (f_segmento(sfaa, s13ae, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sfa9 = smoothstep(-0.075000003, 0.075000003, sf72.z));
float sfac = max(((sf72.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sf73))), ((lerp(0.791000009, 0.799000025, sfa9) + (lerp(0.620000005, 0.720000029, sfa9) * max(0.0, (sf73 - 0.0299999993)))) - sf72.y));
(sfa8 = min(sfa8, sfac));
if ((_uvCav > -5.0))
{
(sf6e *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sfa8))));
(sfa8 += 0.00700000022);
}
float sfad = max(fwidth(sfa8), 0.000250000012);
float sfae = smoothstep(sfad, (-sfad), sfa8);
float4 sfaf = f_grezza(50.0);
float3 sfb0 = f_lin_float4(sfaf);
float3 sfb1 = f_lin_float4(f_grezza(51.0));
float3 sfb2 = lerp(sfb0, sfb1, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sf72.x + sf72.y) * 138.0)) * 0.5)) * step(0.5, sfaf.w)));
float sfb3 = (1.0 - smoothstep(0.300000012, 1.20000005, (fwidth(sf7f.x) * 1000.0)));
float sfb4 = ((sin((sf7f.x * 5200.0)) * 0.5) + 0.5);
(sfb2 *= (0.899999976 + ((0.100000001 * sfb4) * sfb3)));
float sfb5 = smoothstep(-0.00499999989, -0.00419999985, sfa8);
float sfb6 = (smoothstep(0.000600000028, 0.000199999995, abs((sfa8 + 0.0046000001))) * step(0.300000012, frac(((sf7f.x + sf7f.y) * 330.0))));
(sfb2 = lerp(sfb2, (sfb0 * 0.860000014), sfb5));
(sfb2 *= (1.0 - ((0.300000012 * sfb6) * sfb3)));
(sf6e *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sfa8)) * (1.0 - sfae))));
(sf6e = lerp(sf6e, sfb2, sfae));
(sc9c = lerp(sc9c, 0.550000012, sfae));
(sca1 = lerp(sca1, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sfa8)) + (0.00039999999 * sfb5)) - ((0.000300000014 * sfb6) * sfb3)) + ((5.99999985e-05 * sfb4) * sfb3)), sfae));
}
bool s13af = sf71;
if (s13af)
{
(s13af = (sf70.x > 0.0199999996));
}
if (s13af)
{
(sc9c -= ((0.129999995 * sf70.x) * smoothstep(0.349999994, 0.75, f_onde(((sf72.xy * 34.0) + (sf72.z * 23.0))))));
float2 sfb7 = (sf7f * float2(170.0, 140.0));
float2 sfb8 = floor(sfb7);
float2 sfb9 = ((frac(sfb7) - 0.5) - ((vec2_ctor(f_caso((sfb8 + 6.0)), f_caso((sfb8 + 9.0))) - 0.5) * 0.5));
float sfba = step(0.930000007, f_caso((sfb8 + 13.0)));
float sfbb = length((sfb9 * float2(1.14999998, 0.850000024)));
float sfbc = (0.100000001 + (0.200000003 * f_caso((sfb8 + 27.0))));
float sfbd = (((sfba * smoothstep(sfbc, (sfbc * 0.600000024), sfbb)) * sf74) * (1.0 - smoothstep(0.200000003, 0.699999988, fwidth(sfb7.x))));
(sc9c = lerp(sc9c, 0.140000001, sfbd));
}
}
void f_elastico(inout float3 sfbf)
{
float sfc0 = _uvRest.y;
float sfc1 = atan_emu(_uvRest.x, _uvRest.z);
float sfc2 = max(fwidth(sfc0), (fwidth(sfc1) * 0.150000006));
float sfc3 = (1.0 - smoothstep(0.000600000028, 0.00219999999, sfc2));
float sfc4 = smoothstep(0.952000022, 0.953499973, sfc0);
float sfc5 = ((sin(((sfc1 * 95.0) + (1.5 * sin((sfc1 * 23.0))))) * 0.5) + 0.5);
(sfbf *= (1.0 - (((0.159999996 * sfc4) * sfc5) * sfc3)));
(sca1 += (((sfc4 * sfc5) * 0.000899999985) * sfc3));
float sfc6 = max(smoothstep(0.000699999975, 0.000300000014, abs((sfc0 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((sfc0 - 0.967999995))));
(sfc6 = (max(sfc6, smoothstep(0.000699999975, 0.000300000014, abs((sfc0 - 0.633000016)))) * step(0.349999994, frac((sfc1 * 62.0)))));
(sfbf = lerp(sfbf, ((sfbf * 1.70000005) + 0.0599999987), ((sfc6 * sfc3) * 0.600000024)));
(sca1 -= ((sfc6 * 0.000199999995) * sfc3));
(sfbf *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((sfc0 - 0.951499999)))) * sfc3)));
if ((_uvRest.z > 0.0))
{
float sfc7 = _uvRest.x;
float sfc8 = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((sfc7 * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((sfc7 * 260.0)))))));
(sfc8 = min(sfc8, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(sfc8 = min(sfc8, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float sfc9 = max(fwidth(sfc8), 0.000199999995);
float sfca = smoothstep((0.00209999993 + sfc9), (0.00209999993 - sfc9), sfc8);
(sfbf *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, sfc8)) * (1.0 - sfca))));
(sfbf = lerp(sfbf, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((sfc0 + sfc7) * 2600.0))) * sfc3))), sfca));
(sca1 = lerp(sca1, (0.00109999999 * sqrt(max(0.0, (1.0 - ((sfc8 * sfc8) / 4.80000017e-06))))), sfca));
}
}
float f_dirndl(inout float3 sfcc, in float3 sfcd, in float3 sfce, in float sfcf)
{
float3 sfd0 = _uvRest;
float sfd1 = abs(sfd0.x);
float sfd2 = (abs(atan_emu(sfd0.x, (sfd0.z + 0.00499999989))) / 1.57079995);
float sfd3 = step(0.0, sfd0.z);
float sfd4 = sfd0.y;
float sfd5 = {0.0};
if ((sfd0.z < 0.0))
{
(sfd2 = (2.0 - sfd2));
}
float sfd6 = max(fwidth(sfd4), max(fwidth(sfd1), 0.000199999995));
float sfd7 = (1.0 - smoothstep(0.00039999999, 0.00159999996, sfd6));
float s1490 = (sfd2 / 0.340000004);
float sfd8 = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s1490 * s1490))))));
float sfd9 = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, sfd4)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, sfd4)));
float s13b0 = {0};
if ((sfd4 > 1.01999998))
{
(s13b0 = max((sfd4 - sfd8), (sfd1 - sfd9)));
}
else
{
(s13b0 = -1.0);
}
float sfda = s13b0;
float sfdb = smoothstep((-sfd6), sfd6, sfda);
(sfcc = lerp(sfcc, sfce, sfdb));
float sfdc = smoothstep((0.00340000005 + sfd6), (0.00340000005 - sfd6), abs((sfda + 0.00340000005)));
(sfcc = lerp(sfcc, (sfcd * 0.920000017), sfdc));
(sfd5 += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((sfda + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, sfda)) * sfdb)));
(sfcc *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, sfda)) * sfdb) * (1.0 - sfdc))));
float sfdd = (smoothstep(0.00449999981, 0.0, abs((sfda - 0.0120000001))) * sfdb);
(sfd5 += ((((sfdd * 0.00079999998) * (0.5 + (0.5 * sin((sfd0.x * 900.0))))) * sfd7) * step(sfd1, (sfd9 - 0.0120000001))));
float sfde = (((1.0 - sfdb) * (1.0 - sfdc)) * step(1.03600001, sfd4));
if ((sfde > 0.0))
{
float sfdf = (sfd1 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, sfd4))));
(sfd5 -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(sfdf))) * sfde));
(sfcc *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(sfdf))) * sfde) * (0.400000006 + (0.600000024 * sfd7)))));
bool s13b1 = (sfd3 > 0.5);
if (s13b1)
{
(s13b1 = (sfd1 < 0.0500000007));
}
if (s13b1)
{
float sfe0 = smoothstep((0.0205000006 + sfd6), (0.0205000006 - sfd6), sfd1);
(sfcc = lerp(sfcc, (sfcc * 0.620000005), (sfe0 * sfde)));
float sfe1 = smoothstep((0.00240000011 + sfd6), (0.00240000011 - sfd6), abs((sfd1 - 0.0225000009)));
(sfcc = lerp(sfcc, (sfcd * 0.920000017), (sfe1 * sfde)));
(sfd5 += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((sfd1 - 0.0225000009)))) * sfde));
float sfe2 = ((sfd4 - 1.05200005) / 0.0344999991);
float sfe4 = frac(sfe2);
float sfe5 = (step(0.0, sfe2) * step(sfe2, 6.0));
if ((sfe5 > 0.5))
{
float sfe6 = abs((sfd0.x - lerp(-0.0270000007, 0.0270000007, sfe4)));
float sfe7 = abs((sfd0.x - lerp(0.0270000007, -0.0270000007, sfe4)));
float sfe8 = (min(sfe6, sfe7) * 0.819999993);
float sfe9 = (smoothstep((0.00170000002 + sfd6), (0.00170000002 - sfd6), sfe8) * step(sfd1, 0.0270000007));
float s13b2 = {0};
if ((sfe6 < sfe7))
{
(s13b2 = sfd0.x);
}
else
{
(s13b2 = (-sfd0.x));
}
float sfea = (0.800000012 + ((0.280000001 * sin(((sfd0.y + s13b2) * 3400.0))) * sfd7));
(sfcc *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, sfe8)) * (1.0 - sfe9)) * step(sfd1, 0.0280000009))));
(sfcc = lerp(sfcc, (((sfcd * 1.25) * sfea) + 0.0199999996), sfe9));
(sfd5 += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((sfe8 * sfe8) / 2.90000003e-06))))) * sfe9));
}
float sfeb = length(vec2_ctor((sfd1 - 0.0274999999), ((sfe4 - step(0.5, sfe4)) * 0.0344999991)));
float sfec = (step(-0.300000012, sfe2) * step(sfe2, 6.30000019));
float sfed = (smoothstep((0.00359999994 + sfd6), (0.00359999994 - sfd6), sfeb) * sfec);
(sfcc = lerp(sfcc, float3(0.620000005, 0.579999983, 0.5), sfed));
(sfcc = lerp(sfcc, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + sfd6), (0.00150000001 - sfd6), sfeb) * sfec)));
(sfd5 += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((sfeb - 0.00260000001)))) * sfec));
(sc9c = lerp(sc9c, 0.349999994, sfed));
}
}
float sfee = (sfd2 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - sfd4) / 0.504999995), 0.0, 1.0)));
float sfef = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - sfd4) / 0.529999971), 0.0, 1.0), 0.720000029)));
float sff0 = max(((sfee * 1.57079995) * sfef), (0.527999997 - sfd4));
float sff1 = max(fwidth(sff0), 0.000300000014);
bool s13b3 = (sfd3 > 0.5);
if (s13b3)
{
(s13b3 = (sfd4 < 1.00999999));
}
if (s13b3)
{
float3 sff2 = sfcc;
float sff3 = (1.0 - smoothstep((-sff1), sff1, sff0));
(sfcc = lerp((sfcc * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, sff0))))), sfcd, sff3));
(sfd5 += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, sff0))));
float sff4 = (1.0 - smoothstep(0.000500000024, 0.00179999997, sff1));
(sfcc *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((sff0 + 0.0109999999))))) * sff4)));
(sfcc = lerp(sfcc, min(float3(1.0, 1.0, 1.0), ((sfcc * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((sff0 + 0.0092000002)))) * step(0.400000006, frac(((sfd0.x + sfd4) * 210.0)))) * sff4) * 0.699999988)));
float sff5 = ((sff3 * (1.0 - smoothstep(0.00100000005, (0.00499999989 + sff1), abs((sff0 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, sff1)));
(sfcc *= (1.0 + (0.140000001 * sff5)));
(sfd5 += (0.000549999997 * sff5));
bool s13b4 = (sfd4 > 0.540000021);
if (s13b4)
{
(s13b4 = (sfd4 < 0.620000005));
}
if (s13b4)
{
float sff6 = abs((sfd4 - 0.578000009));
float sff7 = (1.0 - smoothstep(0.00120000006, 0.00449999981, sfd6));
float sff8 = (1.0 - smoothstep(0.00449999981, 0.0109999999, sfd6));
float sff9 = ((sff3 * smoothstep(0.0130000003, 0.0240000002, (-sff0))) * sff8);
float sffa = (sff9 * (1.0 - smoothstep((0.0130000003 - sfd6), (0.0130000003 + sfd6), sff6)));
float sffb = (1.0 - smoothstep(0.000449999992, (0.00115000003 + sfd6), abs((sff6 - 0.0109999999))));
float sffc = (abs((frac(((sfd0.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float sffd = ((sffc * 0.639999986) + sff6);
float sffe = (1.0 - smoothstep(0.000479999988, (0.00135000004 + sfd6), abs((sffd - 0.00760000013))));
float sfff = (1.0 - smoothstep(0.00100000005, (0.00200000009 + sfd6), sffd));
float s1000 = ((sffa * sff7) * max(sffb, max(sffe, sfff)));
(sfcc *= (1.0 - (0.180000007 * sffa)));
(sfcc = lerp(sfcc, sfce, (0.639999986 * s1000)));
float s1001 = (sffa * (1.0 - sff7));
float s1002 = (s1001 * (1.0 - smoothstep((0.00499999989 - sfd6), (0.00499999989 + sfd6), sff6)));
(sfcc = lerp(sfcc, sff2, (0.340000004 * s1001)));
(sfcc = lerp(sfcc, sfce, (0.400000006 * s1002)));
(sfd5 += ((0.000319999992 * sffa) + (0.000479999988 * s1000)));
}
float s1003 = (smoothstep(0.944999993, 1.0, sfd4) * sff3);
(sfd5 += ((s1003 * 0.00159999996) * sin(((sfd0.x * 420.0) + (2.0 * sin((sfd0.x * 90.0)))))));
(sfcc *= (1.0 - (((0.119999997 * s1003) * (0.5 + (0.5 * sin(((sfd0.x * 420.0) + (2.0 * sin((sfd0.x * 90.0)))))))) * sfd7)));
}
float s1004 = (abs((sfd4 - 1.01800001)) - 0.0185000002);
float s13b5 = {0};
if ((sfd1 < 0.200000003))
{
(s13b5 = smoothstep(sfd6, (-sfd6), s1004));
}
else
{
(s13b5 = 0.0);
}
float s1005 = s13b5;
(sfcc *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, s1004)) * step(0.0, s1004)) * step(sfd1, 0.200000003))));
(sfcc = lerp(sfcc, (sfcd * 0.899999976), s1005));
(sfd5 += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, s1004)) * step(sfd1, 0.200000003)));
(sfcc = lerp(sfcc, min(float3(1.0, 1.0, 1.0), ((sfcd * 1.35000002) + 0.0299999993)), ((((s1005 * smoothstep(0.000899999985, 0.00039999999, abs((s1004 + 0.00350000011)))) * step(0.400000006, frac((atan_emu(sfd0.x, sfd0.z) * 32.0)))) * sfd7) * 0.699999988)));
return (sfd5 * sfcf);
}
float f_cappuccio(inout float3 s1007, in float s1008, in bool s1009, in float s100a)
{
float s100b = ((_uvUvp.x - 0.200000003) / 0.519999981);
float s100c = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float s100d = (s100b * 660.0);
float s100e = (s100c * 275.0);
float s100f = {0.0};
float s1010 = (abs((abs((s100b - 0.5)) - lerp(0.155000001, 0.100000001, s100c))) * 660.0);
float s1011 = step(0.419999987, frac((s100e * 0.300000012)));
float s1012 = step(0.419999987, frac((s100d * 0.300000012)));
float s13b6 = {0};
if (s1009)
{
(s13b6 = 0.25);
}
else
{
(s13b6 = 1.0);
}
float s1013 = s13b6;
float s1014 = max(fwidth(s100d), fwidth(s100e));
float s1015 = (s100a * (1.0 - smoothstep(0.5, 1.60000002, s1014)));
float s1016 = exp((((-s1010) * s1010) / 1.60000002));
float s1491 = ((s1010 - 3.20000005) / 2.4000001);
float s1017 = exp((-(s1491 * s1491)));
float s1018 = (smoothstep(0.75, 0.300000012, abs((s1010 - 4.19999981))) * s1011);
(s100f += (((-0.00109999999 * s1016) + (0.000500000024 * s1017)) + (((0.000349999988 * s1018) * s1015) * s1013)));
(s1007 *= (1.0 - ((0.379999995 * s1016) * s100a)));
(s1007 = lerp(s1007, ((s1007 * 1.5) + 0.0199999996), ((s1018 * s1015) * 0.75)));
float s1019 = (s100e - 21.0);
float s101a = exp((((-s1019) * s1019) / 1.5));
float s101b = (smoothstep(0.75, 0.300000012, abs((s1019 - 3.0))) * s1012);
float s1492 = ((s100e - 9.0) / 5.0);
float s101c = exp((-(s1492 * s1492)));
(s100f += (((-0.000899999985 * s101a) + ((0.000899999985 * s101c) * (0.850000024 + (0.150000006 * sin(((s100d * 0.550000012) + (3.0 * f_onde(vec2_ctor((s100d * 0.0399999991), 3.0))))))))) + (((0.000349999988 * s101b) * s1015) * s1013)));
(s1007 *= (1.0 - ((0.340000004 * s101a) * s100a)));
(s1007 = lerp(s1007, ((s1007 * 1.5) + 0.0199999996), ((s101b * s1015) * 0.75)));
float s101d = (f_onde(vec2_ctor((s100e * 0.0850000009), ((s1010 * 0.0199999996) + 7.0))) - 0.5);
float s101e = (f_onde(vec2_ctor((s100d * 0.0949999988), (s100e * 0.0199999996))) - 0.5);
(s100f += (lerp(0.449999988, 1.0, step(0.899999976, s1013)) * (((0.00159999996 * s101d) * exp(((-s1010) / 11.0))) + ((0.00139999995 * s101e) * exp(((-abs(s1019)) / 9.0))))));
float s101f = min(s100d, (660.0 - s100d));
bool s13b8 = (s1008 < 0.5);
if (s13b8)
{
(s13b8 = (s101f < 74.0));
}
bool s13b7 = s13b8;
if (s13b7)
{
(s13b7 = (s100e < 30.0));
}
if (s13b7)
{
float s1020 = ((9.0 + ((62.0 - s101f) * 0.150000006)) + (1.10000002 * sin((s101f * 0.189999998))));
float s1021 = abs((s100e - s1020));
float s1022 = (step(16.0, s101f) * step(s101f, 62.0));
float s1023 = (smoothstep(2.0999999, 1.29999995, s1021) * s1022);
float2 s1024 = (abs(vec2_ctor((s101f - 33.0), (s100e - 13.0))) - float2(4.5999999, 2.20000005));
float s1025 = (length(max(s1024, 0.0)) - 1.60000002);
float s1026 = smoothstep(0.5, -0.5, s1025);
float s1027 = length(vec2_ctor((s101f - 64.0), (s100e - 9.0)));
float s1028 = smoothstep(0.899999976, 0.300000012, abs((s1027 - 3.0999999)));
float s1029 = smoothstep(3.20000005, 2.20000005, length(vec2_ctor((s101f - 17.0), (s100e - 16.0))));
float s102a = (exp(((-max(0.0, (min((s1021 - 2.0), (s1025 + 0.5)) + 1.0))) / 1.79999995)) * s1022);
(s1007 *= (1.0 - ((0.300000012 * s102a) * s100a)));
(s1023 = max(s1023, s1029));
(s100f += ((((0.00159999996 * sqrt(max(0.0, (1.0 - ((s1021 * s1021) / 4.4000001))))) * s1023) + (0.00300000003 * s1026)) + (0.000699999975 * s1028)));
(s1007 = lerp(s1007, (float3(0.0500000007, 0.0520000011, 0.0560000017) * (0.800000012 + ((0.400000006 * step(0.5, frac(((s101f * 0.5) + (s100e * 0.349999994))))) * s1015))), s1023));
(s1007 = lerp(s1007, float3(0.0160000008, 0.0160000008, 0.0160000008), s1026));
(s1007 = lerp(s1007, float3(0.300000012, 0.310000002, 0.319999993), s1028));
(s1007 = lerp(s1007, float3(0.00400000019, 0.00400000019, 0.00400000019), (smoothstep(2.5999999, 2.0, s1027) * (1.0 - s1023))));
}
if ((s1008 > 0.5))
{
(s1007 = ((lerp(vec3_ctor(dot(s1007, float3(0.300000012, 0.5, 0.200000003))), s1007, 0.620000005) * 0.800000012) + 0.00600000005));
float2 s102b = (vec2_ctor(s100d, s100e) * 0.550000012);
(s1007 *= (1.0 - (((0.100000001 * s1015) * sin((s102b.x * 6.28299999))) * sin((s102b.y * 6.28299999)))));
float2 s102c = (abs(vec2_ctor((s100d - 330.0), (s100e - 236.0))) - float2(15.0, 8.0));
float s102d = smoothstep(0.600000024, -0.600000024, max(s102c.x, s102c.y));
(s1007 = lerp(s1007, float3(0.0350000001, 0.0350000001, 0.0350000001), s102d));
(s1007 = lerp(s1007, float3(0.550000012, 0.550000012, 0.550000012), ((((s102d * s1015) * step(0.5, f_onde(vec2_ctor((s100d * 0.899999976), (floor((s100e * 0.280000001)) * 9.0))))) * step(abs((s100e - 236.0)), 4.5)) * step(abs((s100d - 330.0)), 11.0))));
}
return (s100f * s100a);
}
float3 f_testaModello_float4(in float3 s1033, inout float4 s1034)
{
float s1035 = step(0.899999976, s1034.y);
float s1036 = step(0.449999988, s1034.w);
float s1037 = step(0.100000001, (s1034.w - (0.5 * s1036)));
float s13b9 = {0};
if ((s1035 > 0.5))
{
(s13b9 = 1.24000001);
}
else
{
(s13b9 = (1.0 + (0.25 * s1034.y)));
}
float s1038 = s13b9;
(s1034.y = s1035);
(s1034.w = s1036);
(s1033.z -= (0.0299999993 * s1037));
(s1033.y = (1.54999995 + (((s1033.y + (0.0500000007 * s1035)) - 1.54999995) / s1038)));
(s1033.xz /= s1038);
(s1033.y = (1.65999997 + ((s1033.y - 1.65999997) / (1.0 - (0.0350000001 * s1034.x)))));
(s1033.x /= (1.0 - (0.0450000018 * s1034.x)));
return s1033;
}
float f_attaccatura(in float s103a, in float s103b)
{
if ((s103a < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((s103a * 0.100000001)))) + ((s103b * 0.0299999993) * smoothstep(10.0, 34.0, s103a))) - ((0.0240000002 * smoothstep(32.0, 50.0, s103a)) * (1.0 - (s103b * 0.5))));
}
if ((s103a < 65.0))
{
return lerp((1.72809994 + (s103b * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, s103a));
}
if ((s103a < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, s103a));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, s103a));
}
float3 f_getAmbientLightIrradiance(const float3 s103f)
{
float3 s1040 = s103f;
return s1040;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s104d, inout _sIncidentLight_0 s104e)
{
(s104e._ucolor = s104d._ucolor);
(s104e._udirection = s104d._udirection);
(s104e._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s1052, const float3 s1053)
{
float s1054 = dot(s1053, s1052._udirection);
float s1055 = ((0.5 * s1054) + 0.5);
float3 s1056 = lerp(s1052._ugroundColor, s1052._uskyColor, s1055);
return s1056;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s1058, const float3 s1059, const float s105a)
{
float s105b = f_pow2(s105a);
float s105c = ((2.0 * s105b) / (1.0 + s105b));
float s105d = dot(s1059, s1058._udirection);
float s105e = (0.5 * length(vec2_ctor(ddx(s105d), ddy(s105d))));
float s105f = (f_pow2(s105c) * (1.0 - f_pow2(s105d)));
float s1060 = sqrt((f_pow2((s105d + s105e)) + s105f));
float s1061 = sqrt((f_pow2((s105d - s105e)) + s105f));
float s1062 = clamp(((s105d / max((s1060 + s1061), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s1058._ugroundColor, s1058._uskyColor, s1062) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s1064, const float3 s1065, const float s1066)
{
float3 s1067 = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s1068 = normalize(lerp(s1064, s1065, f_pow4(s1066)));
(s1067 += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s1068, s1066));
return s1067;
}
float f_V_GGX_SmithCorrelated(const float s1078, const float s1079, const float s107a)
{
float s107b = f_pow2(s1078);
float s107c = (s1079 * sqrt((s107b + ((1.0 - s107b) * f_pow2(s107a)))));
float s107d = (s107a * sqrt((s107b + ((1.0 - s107b) * f_pow2(s1079)))));
return (0.5 / max((s107c + s107d), 9.99999997e-07));
}
float f_D_GGX(const float s107f, const float s1080)
{
float s1081 = f_pow2(s107f);
float s1082 = ((f_pow2(s1080) * (s1081 - 1.0)) + 1.0);
return ((0.318309873 * s1081) / f_pow2(s1082));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s1084, const float3 s1085, const float3 s1086, const _sPhysicalMaterial_0 s1087)
{
float3 s1088 = s1087._uspecularColorBlended;
float s1089 = s1087._uspecularF90;
float s108a = max(s1087._uroughness, 0.0450000018);
float s108b = f_pow2(s108a);
float3 s108c = normalize((s1084 + s1085));
float s108d = clamp(dot(s1086, s1084), 0.0, 1.0);
float s108e = clamp(dot(s1086, s1085), 0.0, 1.0);
float s108f = clamp(dot(s1086, s108c), 0.0, 1.0);
float s1090 = clamp(dot(s1085, s108c), 0.0, 1.0);
float3 s1091 = f_F_Schlick(s1088, s1089, s1090);
float s1092 = f_V_GGX_SmithCorrelated(s108b, s108d, s108e);
float s1093 = f_D_GGX(s108b, s108f);
return (s1091 * (s1092 * s1093));
}
void f_computeMultiscattering(const float2 s10cb, const float3 s10cc, const float s10cd, inout float3 s10ce, inout float3 s10cf)
{
float3 s10d0 = s10cc;
float3 s10d1 = ((s10d0 * s10cb.x) + (s10cd * s10cb.y));
float s10d2 = (s10cb.x + s10cb.y);
float s10d3 = (1.0 - s10d2);
float3 s10d4 = (s10d0 + ((1.0 - s10d0) * 0.0476190001));
float3 s10d5 = ((s10d1 * s10d4) / (1.0 - (s10d3 * s10d4)));
(s10ce += s10d1);
(s10cf += (s10d5 * s10d3));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s10d7, const float3 s10d8, const float3 s10d9, const float3 s10da, const float3 s10db, const _sPhysicalMaterial_0 s10dc, inout _sReflectedLight_0 s10dd)
{
float s10de = clamp(dot(s10d9, s10d7._udirection), 0.0, 1.0);
float3 s10df = (s10de * s10d7._ucolor);
float3 s10e0 = f_BRDF_GGX__sPhysicalMaterial_0(s10d7._udirection, s10da, s10d9, s10dc);
(s10dd._udirectSpecular += ((s10df * s10e0) * s10dc._umultiScatteringCompensation));
float3 s10e1 = normalize((s10d7._udirection + s10da));
float s10e2 = clamp(dot(s10da, s10e1), 0.0, 1.0);
float3 s10e3 = f_F_Schlick(s10dc._uspecularColor, s10dc._uspecularF90, s10e2);
float3 s10e4 = f_BRDF_Lambert(s10dc._udiffuseContribution);
(s10dd._udirectDiffuse += ((s10df * s10e4) * (1.0 - s10e3)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s10e6, const float3 s10e7, const float3 s10e8, const float3 s10e9, const float3 s10ea, const _sPhysicalMaterial_0 s10eb, inout _sReflectedLight_0 s10ec)
{
float3 s10ed = {0.0, 0.0, 0.0};
float3 s10ee = {0.0, 0.0, 0.0};
f_computeMultiscattering(s10eb._udfg, s10eb._uspecularColor, s10eb._uspecularF90, s10ed, s10ee);
float3 s10ef = ((s10e6 * f_BRDF_Lambert(s10eb._udiffuseContribution)) * ((1.0 - s10ed) - s10ee));
(s10ec._uindirectDiffuse += s10ef);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s10f1, const float3 s10f2, const float3 s10f3, const float3 s10f4, const float3 s10f5, const float3 s10f6, const _sPhysicalMaterial_0 s10f7, inout _sReflectedLight_0 s10f8)
{
float3 s10f9 = {0.0, 0.0, 0.0};
float3 s10fa = {0.0, 0.0, 0.0};
float3 s10fb = {0.0, 0.0, 0.0};
float3 s10fc = {0.0, 0.0, 0.0};
f_computeMultiscattering(s10f7._udfg, s10f7._uspecularColor, s10f7._uspecularF90, s10f9, s10fa);
f_computeMultiscattering(s10f7._udfg, s10f7._udiffuseColor, s10f7._uspecularF90, s10fb, s10fc);
float3 s10fd = lerp(s10f9, s10fb, s10f7._umetalness);
float3 s10fe = lerp(s10fa, s10fc, s10f7._umetalness);
float3 s10ff = (s10f1 * (s10fd + s10fe));
(s10f8._uindirectSpecular += s10ff);
}
float f_getShadow_float4(const uint s110f, in float2 s1110, in float s1111, in float s1112, in float s1113, in float4 s1114)
{
float s1115 = {1.0};
(s1114.xyz /= s1114.w);
(s1114.z += s1112);
bool s13bc = (s1114.x >= 0.0);
if (s13bc)
{
(s13bc = (s1114.x <= 1.0));
}
bool s13bb = s13bc;
if (s13bb)
{
(s13bb = (s1114.y >= 0.0));
}
bool s13ba = s13bb;
if (s13ba)
{
(s13ba = (s1114.y <= 1.0));
}
bool s1116 = s13ba;
bool s13bd = s1116;
if (s13bd)
{
(s13bd = (s1114.z <= 1.0));
}
bool s1117 = s13bd;
if (s1117)
{
float s1118 = gl_texture2DLod(s110f, s1114.xy, 0.0).x;
(s1115 = step(s1114.z, s1118));
}
return lerp(1.0, s1115, s1111);
}
float3x3 f_getTangentFrame(in float3 s111a, in float3 s111b, in float2 s111c)
{
float3 s111d = ddx(s111a);
float3 s111e = ddy(s111a);
float2 s111f = ddx(s111c);
float2 s1120 = ddy(s111c);
float3 s1121 = s111b;
float3 s1122 = cross(s111e, s1121);
float3 s1123 = cross(s1121, s111d);
float3 s1124 = ((s1122 * s111f.x) + (s1123 * s1120.x));
float3 s1125 = ((s1122 * s111f.y) + (s1123 * s1120.y));
float s1126 = max(dot(s1124, s1124), dot(s1125, s1125));
float s13be = {0};
if ((s1126 == 0.0))
{
(s13be = 0.0);
}
else
{
(s13be = rsqrt(s1126));
}
float s1127 = s13be;
return mat3_ctor((s1124 * s1127), (s1125 * s1127), s1121);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s112a = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s112b = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s112c = _uemissive;
{
float s112d = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s13bf = {0};
if ((_uvDis >= 0.0))
{
(s13bf = (s112d > _uvDis));
}
else
{
(s13bf = (s112d < (-_uvDis)));
}
if (s13bf)
{
discard;
}
if ((s112d > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s112e = int_ctor((_uvChi.z + 0.5));
int s112f = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s112e, s112f);
bool s1130 = (s112f == 18);
bool s1131 = {false};
if (s1130)
{
(s112f = 5);
}
float3 s1132 = {0.5, 0.5, 0.5};
(sc9d = 0.0);
(sc9c = 0.75);
(sc9e = 1.0);
(sc9f = 0.0);
(sca1 = 0.0);
(sca0 = float3(0.5, 0.5, 1.0));
float s1133 = length(_uvViewPosition);
float s1134 = (1.0 - smoothstep(5.0, 11.0, s1133));
float2 s1135 = (_uvUvp * 1280.0);
if ((s112e < 12))
{
(sca0 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s112e))).xyz);
}
float s13c0 = {0};
if ((s112e == 11))
{
(s13c0 = 1.0);
}
else
{
(s13c0 = sca0.z);
}
(sc9e = s13c0);
if ((s112e < 8))
{
float s1136 = max(smoothstep(0.340000004, 0.159999996, sc9e), smoothstep(0.720000029, 0.920000017, length(((sca0.xy * 2.0) - 1.0))));
(sc9e = lerp(sc9e, 0.720000029, s1136));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), s1136));
bool s13c1 = (_uvChi.x > 44.5);
if (s13c1)
{
(s13c1 = (_uvChi.x < 49.5));
}
if (s13c1)
{
(sc9e = 0.920000017);
(sca0 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s112e == 1))
{
(sc9e = max(sc9e, 0.75));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s13c2 = (s112f != 2);
if (s13c2)
{
(s13c2 = (_uvCav > -5.0));
}
if (s13c2)
{
(sc9e = lerp(sc9e, 1.0, 0.5));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s112f == 15))
{
(sc9e = lerp(sc9e, 1.0, 0.850000024));
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s13c4 = (s112e == 3);
if (s13c4)
{
(s13c4 = (f_grezza(54.0).w > 0.5));
}
bool s13c3 = s13c4;
if (s13c3)
{
(s13c3 = (_uvRest.y > 0.600000024));
}
bool s1137 = s13c3;
if (s1137)
{
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = 1.0);
}
(sc9b = 0.0);
bool s13c5 = (_uvChi.x > 44.5);
if (s13c5)
{
(s13c5 = (_uvChi.x < 46.5));
}
bool s1138 = s13c5;
bool s13c6 = (_uvCav > -5.0);
if (s13c6)
{
(s13c6 = (!s1138));
}
bool s1139 = s13c6;
bool s13cc = ((!gl_FrontFacing) && s1139);
if (s13cc)
{
(s13cc = (_uvCav < 1.04999995));
}
bool s13cb = s13cc;
if (s13cb)
{
(s13cb = (s112e < 3));
}
bool s13ca = s13cb;
if (s13ca)
{
(s13ca = (abs(_uvRest.x) > 0.129999995));
}
bool s13c9 = s13ca;
if (s13c9)
{
(s13c9 = (abs(_uvRest.x) < 0.519999981));
}
bool s13c8 = s13c9;
if (s13c8)
{
(s13c8 = (_uvRest.y < 1.45000005));
}
bool s13c7 = s13c8;
if (s13c7)
{
(s13c7 = (_uvRest.y > 0.970000029));
}
if (s13c7)
{
discard;
}
if ((s112e == 13))
{
float s113a = floor((_uvUvp.x * 8.0));
float s113b = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s113c = (_uvUvp.y * 2000.0);
float s113d = abs((s113b - 0.5));
float4 s113e = f_tinta(0.0);
float4 s113f = f_tinta(1.0);
float4 s1140 = f_tinta(2.0);
float3 s1141 = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s113e.xyz, s113f.xyz, f_tinta(3.0).xyz);
float s1142 = max(fwidth(s113c), 0.00100000005);
(sc9b = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s1143 = f_grezza(29.0);
int s1144 = (int_ctor(((s1143.w * 255.0) + 0.5)) - 1);
float s1145 = {0};
if ((s1144 < 7))
{
(s113e.xyz = f_taglioCalzone_int(s113e.xyz, f_lin_float4(s1143), s1144, 0.000600000028, s1145));
}
}
if ((s113a < 0.5))
{
float s1146 = smoothstep(0.135000005, 0.125, s113d);
float s1147 = (smoothstep(0.170000002, 0.155000001, s113d) * (1.0 - s1146));
float s1148 = ((smoothstep(0.0299999993, 0.0199999996, abs((s113d - 0.330000013))) * step(0.379999995, frac((s113c / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1142)));
float s1149 = frac(((s113c / 2.5999999) + (step(0.5, s113b) * 0.5)));
float s114a = (smoothstep(0.119999997, 0.239999995, s1149) * smoothstep(0.879999995, 0.75999999, s1149));
float s114b = (1.0 - smoothstep(0.699999988, 1.60000002, s1142));
(s1132 = (s1141 * 0.959999979));
(s1132 = lerp(s1132, (s1140.xyz * 0.550000012), s1147));
(s1132 = lerp(s1132, lerp((s1140.xyz * 0.620000005), (s1140.xyz * lerp(0.280000001, 1.14999998, s114a)), s114b), s1146));
(s1132 *= (1.0 + (0.5 * s1148)));
(sc9e = (1.0 - (0.550000012 * s1147)));
(sca1 = (((((s1146 * s114a) * s114b) * 0.000600000028) - (s1148 * 0.000199999995)) * s1134));
(sc9c = lerp(0.819999993, 0.419999987, s1146));
(sc9b = (1.0 - s1146));
}
else
{
if ((s113a < 1.5))
{
(s1132 = lerp(s1140.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(sc9c = 0.360000014);
(sc9d = 0.550000012);
(sc9b = 0.0);
}
else
{
if ((s113a >= 3.0))
{
(s1132 = f_tessutoCucito(_uvUvp, s113e.xyz, s113f.xyz, s1140.xyz, sca1, sc9c));
(sca1 *= s1134);
}
else
{
if ((s113c >= 200.0))
{
float s13cd = {0};
if ((_uvChi.x > 24.5))
{
(s13cd = 1.0);
}
else
{
(s13cd = 0.0);
}
(s1132 = f_rifinituraTuta(s113b, s113c, s113e.xyz, s113f.xyz, s1140.xyz, s1141, s13cd, sca1, sc9c, sc9d, sc9b));
(sca1 *= s1134);
}
else
{
(s1132 = (s1141 * 0.800000012));
float s114c = ((smoothstep(0.0179999992, 0.00999999978, abs((s113d - 0.400000006))) * step(0.379999995, frac((s113c / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1142)));
(s1132 *= (1.0 + (0.699999988 * s114c)));
(sca1 = (((-s114c) * 0.000199999995) * s1134));
(sc9c = 0.800000012);
}
}
}
}
}
else
{
if ((s112f == 8))
{
float4 s114d = f_grezza(55.0);
float4 s114e = f_grezza(56.0);
float3 s114f = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s114d.x * 4.0) + 0.5)))).xyz;
bool s13ce = (_uvUvp.x > 0.200000003);
if (s13ce)
{
(s13ce = (_uvUvp.y > 0.870000005));
}
bool s1151 = s13ce;
bool s13d0 = (!s1151);
if (s13d0)
{
(s13d0 = (_uvUvp.y > 0.61500001));
}
bool s13cf = s13d0;
if (s13cf)
{
(s13cf = (_uvRest.y > 1.54999995));
}
bool s1152 = s13cf;
float4 s1153 = f_tinta(0.0);
if (s1151)
{
(s1132 = f_irideGente(s114f, f_lin_float4(f_grezza(57.0)), _uvUvp, s1133, _uvCav));
(sc9c = 0.159999996);
(sca0.xy = float2(0.5, 0.5));
}
else
{
if (s1152)
{
float s1154 = (smoothstep(0.419999987, 0.600000024, (s114f.y / max(0.00999999978, s114f.x))) * smoothstep(0.0350000001, 0.119999997, s114f.x));
(s1132 = lerp((s114f * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s114f.x))), s1154));
(sc9c = lerp(0.850000024, 0.25999999, s1154));
(sc9e = lerp(0.300000012, 1.0, s1154));
(sca2 = s1154);
}
else
{
(s114f = lerp(float3(0.5, 0.223000005, 0.134000003), s114f, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s1155 = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s1493 = ((s1155.x - 0.0480000004) / 0.0240000002);
float s1494 = ((s1155.y - 1.64600003) / 0.0219999999);
float s1495 = (s1155.x / 0.0179999992);
float s1496 = ((s1155.y - 1.648) / 0.0170000009);
float s1156 = ((exp(((-(s1493 * s1493)) - (s1494 * s1494))) + ((0.899999976 * exp(((-(s1495 * s1495)) - (s1496 * s1496)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s1155.x)) * step(abs((s1155.y - 1.66499996)), 0.0399999991)));
(s1132 = ((s114f * s1153.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s1132 = lerp(s1132, (s1132 * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s1156, 0.0, 1.0) * s114e.y) * 0.550000012)));
{
float s1157 = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s1158 = (smoothstep(1.70000005, 1.73500001, s1155.y) * s1157);
float s1159 = (smoothstep(1.625, 1.60000002, s1155.y) * s1157);
float s1497 = ((s1155.x - 0.0340000018) / 0.0160000008);
float s1498 = ((s1155.y - 1.67200005) / 0.00800000038);
float s115a = (exp(((-(s1497 * s1497)) - (s1498 * s1498))) * s1157);
float s115b = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s1132 *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s1158) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s1159)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s115a)) * (1.0 + (s115b * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s115c = f_tinta(5.0).xyz;
float3 s115d = f_tinta(10.0).xyz;
float s115e = {0.0};
float s115f = {0.0};
float s1160 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s1161 = f_grezza(58.0);
float3 s1162 = f_testaModello_float4(_uvRest, s1161);
float s1163 = abs(degrees(atan_emu(s1162.x, (s1162.z - 0.00800000038))));
float s1164 = f_attaccatura(s1163, s114e.z);
float s1165 = ((f_onde(vec2_ctor((s1163 * 1.89999998), (s1162.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s1163 * 5.0), (s1162.y * 160.0))) * 0.00600000005));
float s1166 = (((s1162.y - s1164) + s1165) - 0.00800000038);
float s1167 = ((smoothstep(-0.00400000019, 0.00999999978, s1166) * s114e.x) * (1.0 - (s1161.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s1162.y - (s1165 * 2.0))))), smoothstep(68.0, 58.0, s1163)))));
float s1168 = f_caso(floor((_uvUvp * 1500.0)));
(s1167 *= lerp(lerp(0.349999994, 1.0, s1168), 1.0, smoothstep(0.449999988, 0.899999976, s114e.x)));
(s1132 = lerp(s1132, (lerp(s115c, s1132, (0.300000012 * s1161.w)) * lerp((0.579999983 + (0.360000014 * s1160)), 0.800000012, s1161.w)), clamp(s1167, 0.0, 0.970000029)));
(s115e = s1167);
(sc9e *= (1.0 - (0.200000003 * s1167)));
}
float3 s1169 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s116a = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(_uvUvp.x) * 2600.0))));
float s116b = clamp(((max((s1169.y * s114d.y), (s1169.z * s114d.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s116a))), 0.0, 0.920000017);
(s1132 = lerp(s1132, lerp((s115d * (0.699999988 + (0.400000006 * s116a))), (s1132 * 0.5), 0.180000007), s116b));
bool s13d1 = (f_grezza(58.0).x > 0.100000001);
if (s13d1)
{
(s13d1 = (_uvRest.z > 0.0500000007));
}
if (s13d1)
{
float4 s116c = f_grezza(58.0);
float3 s116d = f_testaModello_float4(_uvRest, s116c);
float s116e = s116d.y;
float s116f = abs(s116d.x);
float s1170 = ((1.69550002 + (0.00879999995 * sin((clamp(((s116f - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s116f)));
float s1171 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s116f))));
float s1172 = (((smoothstep(s1171, (s1171 * 0.25), abs((s116e - s1170))) * smoothstep(0.0115, 0.0199999996, s116f)) * smoothstep(0.0595000014, 0.0500000007, s116f)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s116f * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s1132 = lerp(s1132, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s1172 * 0.720000029)));
}
{
float s1173 = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s1173 > 0.5))
{
float2 s1174 = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s1175 = ((_uvUvp.y * 1024.0) > 413.0);
float s13d2 = {0};
if (s1175)
{
(s13d2 = 18.5);
}
else
{
(s13d2 = 16.5);
}
float s1176 = (s13d2 * sqrt(max(0.0, (1.0 - pow((s1174.x / 50.0), 2.20000005)))));
float s1177 = (smoothstep(1.20000005, -1.20000005, (s1174.y - s1176)) * step(s1174.x, 50.0));
float s1178 = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s1179 = (s1177 * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s1178 * 91.0), 2.0))));
float3 s13d3 = {0, 0, 0};
if ((s1178 < 0.400000006))
{
(s13d3 = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s13d4 = {0, 0, 0};
if ((s1178 < 0.699999988))
{
(s13d4 = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s13d4 = float3(0.980000019, 0.660000026, 0.600000024));
}
(s13d3 = s13d4);
}
float3 s117a = s13d3;
(s1132 *= lerp(float3(1.0, 1.0, 1.0), s117a, s1179));
(s115f = s1177);
}
}
(sc9c = lerp(0.5, 0.720000029, s116b));
(sc9c = lerp(sc9c, 0.300000012, s115f));
(sc9c = lerp(sc9c, 0.860000014, clamp(s115e, 0.0, 1.0)));
float s1499 = (s1155.x / 0.0299999993);
(sc9c -= ((0.100000001 * exp((-(s1499 * s1499)))) * step(1.62, s1155.y)));
float2 s117b = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(sca0.xy += ((s117b * s114d.w) * 1.5));
(sca1 = (((s1160 * 0.000119999997) + ((s116b * s1160) * 0.000600000028)) * s1134));
(s1132 = lerp(s1132, (s1132 * float3(0.899999976, 0.819999993, 0.800000012)), (s114d.w * 0.300000012)));
{
float2 s117c = (_uvUvp * 1450.0);
float s117d = (1.0 - smoothstep(0.349999994, 1.0, max(fwidth(s117c.x), fwidth(s117c.y))));
if ((s117d > 0.00999999978))
{
float2 s117e = floor(s117c);
float2 s117f = ((frac(s117c) - 0.5) - ((vec2_ctor(f_caso(s117e), f_caso((s117e + 5.0))) - 0.5) * 0.600000024));
float s149a = ((s1155.x - 0.0199999996) / 0.0299999993);
float s149b = ((s1155.y - 1.65499997) / 0.0350000001);
float s1180 = ((smoothstep(0.340000004, 0.0500000007, length(s117f)) * (0.349999994 + (0.649999976 * f_caso((s117e + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s149a * s149a)) - (s149b * s149b)))));
float s1181 = f_onde((_uvUvp * 210.0));
(sca1 -= (((s1180 * 5.99999985e-05) * s117d) * (1.0 - s116b)));
(s1132 *= (1.0 - ((s1180 * 0.129999995) * s117d)));
(sc9c += ((0.0799999982 * s1180) * s117d));
(s1132 *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s1181 - 0.5) * 1.20000005) * s117d)));
}
}
if ((s1133 < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s114d.w, s1133, sca1, sc9c, sc9e);
}
}
}
}
else
{
bool s13d5 = (s112f == 7);
if ((!s13d5))
{
(s13d5 = (s112f == 9));
}
if (s13d5)
{
float3 s1182 = f_tinta(0.0).xyz;
if ((s112f == 9))
{
(s1132 = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
float s1183 = f_versoPolso();
(s1132 = ((lerp(s1132, float3(0.5, 0.223000005, 0.134000003), s1183) * s1182) * float3(1.85000002, 2.9000001, 3.5999999)));
(sc9c = 0.550000012);
(sca0 = lerp(sca0, float3(0.5, 0.5, 1.0), s1183));
(sc9e = lerp(sc9e, 1.0, s1183));
}
else
{
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = 1.0);
(s1132 = ((float3(0.5, 0.223000005, 0.134000003) * s1182) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s1132, s1133);
}
}
else
{
if ((s112e == 12))
{
float4 s1184 = f_tinta(0.0);
float4 s1185 = f_tinta(1.0);
float4 s1186 = f_tinta(2.0);
float s1187 = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s1188 = ((_uvUvp.y * 2.0) - 1.0);
float s1189 = max(fwidth(s1187), 0.00999999978);
float s118a = max(fwidth(s1188), 0.00100000005);
float s118b = (1.0 - smoothstep(0.600000024, 2.20000005, s1189));
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = 1.0);
float s118c = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s118d = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s118e = (smoothstep((0.0199999996 + s118a), (0.0199999996 - s118a), s1188) * smoothstep(9.0, 11.0, s1187));
float s118f = (smoothstep((-9.0 - s1189), (-9.0 + s1189), s1187) * smoothstep((9.0 + s1189), (9.0 - s1189), s1187));
(s1132 = (s1184.xyz * (0.860000014 + (0.219999999 * s118c))));
(sc9c = 0.720000029);
(sca1 = (((s118d - 0.5) * 0.000199999995) * s118b));
float s1190 = (step(0.5, frac((s1187 * 0.550000012))) * (1.0 - s118e));
(s1132 *= (1.0 - ((0.0700000003 * s1190) * s118b)));
float s1191 = smoothstep(0.0500000007, 0.349999994, s1188);
float s1192 = ((s1191 * smoothstep(76.0, 80.0, s1187)) * smoothstep(102.0, 98.0, s1187));
float s1193 = (abs((frac(((s1187 - 104.0) / 11.5)) - 0.5)) * 11.5);
float s1194 = ((s1191 * smoothstep(104.0, 106.0, s1187)) * smoothstep(1.60000002, 0.200000003, s1193));
(sca1 -= ((s1194 * 0.0013) * s118b));
(s1132 *= (1.0 - ((0.400000006 * s1194) * s118b)));
(sc9e *= (1.0 - ((0.300000012 * s1194) * s118b)));
float s1195 = min(min(abs((s1187 - 78.0)), abs((s1187 - 100.0))), abs((s1187 - 40.0)));
float s1196 = (s1191 * smoothstep(1.5, 0.200000003, s1195));
(sca1 += (((s1192 * 0.00120000006) * s118b) - ((s1196 * 0.00100000005) * s118b)));
(s1132 = lerp(s1132, (s1185.xyz * (0.899999976 + (0.200000003 * s118c))), (s1192 * 0.850000024)));
(s1132 *= (1.0 - ((0.349999994 * s1196) * s118b)));
(s1132 = lerp(s1132, (s1185.xyz * ((0.620000005 + (0.300000012 * s118c)) + (0.180000007 * s118d))), s118e));
(sc9c = lerp(sc9c, 0.550000012, s118e));
(sca1 += ((s118e * (((s118d - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s1187 * 0.550000012) + (3.0 * s118c)))) * smoothstep(12.0, 40.0, s1187)))) * s118b));
float s1197 = (smoothstep(0.100000001, 0.0199999996, abs((s1188 - 0.0199999996))) * smoothstep(12.0, 16.0, s1187));
(sca1 -= ((s1197 * 0.000899999985) * s118b));
(s1132 *= (1.0 - ((0.400000006 * s1197) * s118b)));
float s1198 = ((smoothstep(0.0500000007, 0.0, abs((abs((s1188 - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s1187 / 3.4000001)))) * smoothstep(12.0, 16.0, s1187));
(s1132 = lerp(s1132, ((s1132 * 1.60000002) + 0.0500000007), ((s1198 * 0.5) * s118b)));
(s1132 = lerp(s1132, (s1186.xyz * (0.850000024 + (0.200000003 * s118d))), s118f));
(sca1 += ((s118f * 0.00139999995) * s118b));
if ((s1187 < -9.0))
{
float s1199 = sin((s1187 * 1.70000005));
(sca1 += ((s1199 * 0.000500000024) * s118b));
(s1132 *= (0.860000014 + ((0.100000001 * s1199) * s118b)));
}
float3 s119a = (_uvRest * 1000.0);
float s119b = ((f_onde(vec2_ctor(((s119a.x * 0.109999999) + (s119a.z * 0.0500000007)), ((s119a.y * 0.109999999) - (s119a.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s119a.x * 0.370000005) + (s119a.z * 0.209999993)), ((s119a.y * 0.349999994) - (s119a.z * 0.239999995)))) * 0.400000006));
float s119c = (smoothstep(0.600000024, 0.74000001, s119b) * s1191);
(s1132 = lerp(s1132, float3(0.800000012, 0.850000024, 0.910000026), ((s119c * smoothstep(60.0, 110.0, s1187)) * 0.419999987)));
(sc9c = lerp(sc9c, 0.860000014, (s119c * 0.600000024)));
}
else
{
if ((s112f == 10))
{
float4 s119d = f_tinta(0.0);
(s1132 = s119d.xyz);
(sc9c = s119d.w);
float s119e = (_uvChi.x - 30.0);
float s119f = _uvRest.y;
float s11a0 = ((_uvUvp.y - 0.5) * 40.0);
float s11a1 = (fwidth((_uvUvp.x * 1000.0)) + fwidth((_uvRest.y * 1000.0)));
float s11a2 = (1.0 - smoothstep(0.5, 1.60000002, s11a1));
bool s11a3 = (f_tinta((-s119e)).w > 0.5);
(sca0 = float3(0.5, 0.5, 1.0));
(sc9e = clamp((0.620000005 + (s119f * 3.20000005)), 0.5, 1.0));
float s11a4 = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s11a5 = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s11a6 = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s119f * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s119f * 83.0))) * 0.349999994));
float2 s11a7 = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s11a8 = ((s11a7.x * 0.246999994) + (s11a7.y * 0.968999982));
float s11a9 = ((s11a7.x * 0.968999982) - (s11a7.y * 0.246999994));
float s11aa = (max(fwidth(s11a8), fwidth(s119f)) * 1000.0);
float s11ab = (1.0 - smoothstep(0.5, 1.60000002, s11aa));
if ((s119e > 3.5))
{
(sc9d = 0.899999976);
(sc9c = (0.300000012 + (0.180000007 * s11a4)));
}
else
{
if ((s119e > 2.5))
{
(sc9c = 0.819999993);
(s1132 *= (0.800000012 + (0.400000006 * s11a4)));
(s1132 += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s11a6)) * step(s119f, 0.0599999987)));
(sca1 = ((s11a5 * 0.000300000014) * s11a2));
}
else
{
bool s13d6 = s11a3;
if (s13d6)
{
(s13d6 = (s119e < 1.5));
}
if (s13d6)
{
float s11ac = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s149c = ((s11ac - 0.0920000002) / 0.0299999993);
float s11ad = ((exp((-(s149c * s149c))) * smoothstep(0.0549999997, 0.0850000009, s119f)) * smoothstep(0.135000005, 0.100000001, s119f));
float s11ae = sin(((s11ac * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(sca1 = ((((s11a5 - 0.5) * 0.000500000024) + ((s11ad * s11ae) * 0.00100000005)) * s11a2));
(s1132 *= ((0.800000012 + (0.25999999 * s11a4)) + (0.159999996 * s11a5)));
(s1132 *= (1.0 - ((0.219999999 * s11ad) * smoothstep(0.200000003, -0.899999976, s11ae))));
float s11af = ((smoothstep(0.5, 0.779999971, s11a6) * max(smoothstep(0.135000005, 0.165000007, s11ac), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s119f));
(s1132 = lerp(s1132, ((s1132 * 1.45000005) + 0.0350000001), (s11af * 0.699999988)));
(sc9c += ((0.100000001 * s11a5) + (0.119999997 * s11af)));
if ((s119e > 0.5))
{
(sc9c = 0.850000024);
(sca1 += ((0.00079999998 * s11a2) * s11a5));
}
else
{
float s11b0 = ((((s11a8 - 0.145999998) + ((s11a9 * s11a9) * 9.0)) + ((s119f - 0.0700000003) * 0.349999994)) * 1000.0);
float s11b1 = (((s11a8 - 0.061999999) + ((s119f - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s11b0) < abs(s11a0)))
{
(s11a0 = s11b0);
}
bool s13d7 = (abs(s11a9) > 0.0240000002);
if (s13d7)
{
(s13d7 = (abs(s11b1) < abs(s11a0)));
}
if (s13d7)
{
(s11a0 = s11b1);
}
(sca1 += (((smoothstep(-0.600000024, 0.400000006, s11b0) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s11b1) * step(0.0240000002, abs(s11a9))) * 0.000600000028)) * s11ab));
(s11a2 = max(s11a2, s11ab));
float s11b2 = abs((abs(s11a0) - 2.20000005));
float s13d8 = {0};
if ((abs((s11a0 - s11b0)) < 0.00999999978))
{
(s13d8 = (s11a9 * 1000.0));
}
else
{
float s13d9 = {0};
if ((abs((s11a0 - s11b1)) < 0.00999999978))
{
(s13d9 = (s119f * 1200.0));
}
else
{
(s13d9 = (_uvUvp.x * 1000.0));
}
(s13d8 = s13d9);
}
float s11b3 = (smoothstep(0.75, 0.25, s11b2) * step(0.340000004, frac((s13d8 / 3.79999995))));
(sca1 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s11a0))) * s11a2));
(sca1 += ((0.000500000024 * s11b3) * s11a2));
(s1132 *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s11a0))) * s11a2)));
(s1132 = lerp(s1132, ((s1132 * 1.89999998) + 0.0599999987), ((s11b3 * 0.75) * s11a2)));
}
}
else
{
if ((s119e > 1.5))
{
float s13da = {0};
if (s11a3)
{
(s13da = 0.800000012);
}
else
{
(s13da = 0.360000014);
}
(sc9c = s13da);
if (s11a3)
{
(s1132 *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(sc9c = (s119d.w + (0.100000001 * s11a4)));
(s1132 *= (0.930000007 + (0.100000001 * s11a4)));
if ((s119e < 0.5))
{
(sca1 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s11a9 - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s119f)) * s11ab));
}
int s11b4 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s13dc = (s11b4 >= 0);
if (s13dc)
{
(s13dc = (s11a9 > 0.0));
}
bool s13db = s13dc;
if (s13db)
{
(s13db = (s119f < 0.109999999));
}
if (s13db)
{
float s13dd = {0};
if ((_uvRest.x > 0.0))
{
(s13dd = -0.0120000001);
}
else
{
(s13dd = 0.0120000001);
}
float2 s11b5 = f_scritta_int(s11b4, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s11a8), s119f), vec2_ctor(s13dd, 0.0469999984), 0.0900000036);
float s11b6 = smoothstep(0.25, 0.75, max(s11b5.x, s11b5.y));
float3 s13de = {0, 0, 0};
if ((dot(s119d.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s13de = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s13de = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s1132 = lerp(s1132, s13de, s11b6));
}
float s11b7 = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s119f));
(s1132 = lerp(s1132, ((s1132 * 0.699999988) + 0.159999996), ((s11b7 * 0.5) * s11a2)));
(sc9c += ((0.25 * s11b7) * s11a2));
}
}
}
}
float s11b8 = max(s11aa, (fwidth(s11a9) * 1000.0));
bool s13df = (!s11a3);
if (s13df)
{
(s13df = (s1134 > 0.00100000005));
}
if (s13df)
{
float s11b9 = (s1134 * (1.0 - smoothstep(0.540000021, 1.64999998, s11b8)));
float s11ba = (s1134 * (1.0 - smoothstep(1.70000005, 5.19999981, s11b8)));
float s11bb = ((s11a5 - 0.5) * s11b9);
float s11bc = (s11a4 - 0.5);
bool s11bd = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s119e < 1.5))
{
float s11be = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s1134);
float s11bf = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s119f - 0.0260000005))));
float s11c0 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s119f - 0.119999997) - (0.0419999994 * s11a8)))));
float s11c1 = (max(s11bf, s11c0) * s11ba);
float s11c2 = max(s11be, (0.560000002 * s11c1));
(sc9e *= (1.0 - (0.560000002 * s11c2)));
float s11c3 = max(smoothstep(0.103, 0.158000007, s11a8), (1.0 - smoothstep(-0.108000003, -0.075000003, s11a8)));
float s11c4 = max(s11c3, smoothstep(0.0250000004, 0.0460000001, abs(s11a9)));
float s11c5 = ((s11c4 * (1.0 - smoothstep(0.0359999985, 0.0900000036, s119f))) * smoothstep(0.319999993, 0.680000007, s11a6));
float s11c6 = abs((frac(((((270.0 * s119f) + (15.0 * s11a8)) + (7.0 * abs(s11a9))) + (0.189999998 * s11bc))) - 0.5));
float s11c7 = (((1.0 - smoothstep(0.0149999997, 0.140000001, s11c6)) * s11c5) * s11b9);
float3 s11c8 = (s1132 * ((0.949999988 + (0.0719999969 * s11bc)) + (0.0520000011 * s11bb)));
(s11c8 = lerp(s11c8, vec3_ctor(dot(s1132, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s1132 = (lerp(s1132, s11c8, s1134) * (1.0 - (0.379999995 * s11c2))));
(s1132 = lerp(s1132, ((s1132 * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s11c7 * 0.709999979)));
float s13e0 = {0};
if ((s119e < 0.5))
{
(s13e0 = 0.540000021);
}
else
{
(s13e0 = 0.610000014);
}
float s11c9 = ((s13e0 + (0.0900000036 * s11bc)) + (0.0949999988 * s11bb));
float s11ca = max(0.0, ((sc9c - s119d.w) - (0.100000001 * s11a4)));
(sc9c = lerp(sc9c, (((s11c9 + (0.104999997 * s11c5)) + (0.100000001 * s11c2)) + s11ca), s1134));
(sca1 += (((0.00013 * s11bb) - (0.000220000002 * s11c7)) - (0.000349999988 * s11c1)));
}
else
{
if ((s119e > 3.5))
{
float s11cb = abs((frac((((590.0 * s119f) + (34.0 * s11a8)) - (0.0799999982 * s11bc))) - 0.5));
float s11cc = ((0.25 - s11cb) * s11b9);
float s13e1 = {0};
if (s11bd)
{
(s13e1 = 0.419999987);
}
else
{
(s13e1 = 0.219999999);
}
float3 s11cd = lerp(s1132, float3(0.460000008, 0.50999999, 0.560000002), s13e1);
(s1132 = (lerp(s1132, s11cd, s1134) * ((1.0 + (0.219999999 * s11cc)) + (0.0549999997 * s11bb))));
(sc9d = lerp(sc9d, 0.75999999, s1134));
(sc9c = lerp(sc9c, ((0.414999992 + (0.140000001 * s11cc)) + (0.0799999982 * s11bb)), s1134));
(sca1 += (s11cc * 0.000150000007));
}
else
{
if ((s119e > 2.5))
{
float s11ce = (1.0 - smoothstep(0.0189999994, 0.0240000002, s119f));
float s11cf = smoothstep(0.0260000005, 0.0520000011, abs((s11a8 - 0.0109999999)));
float s11d0 = abs((frac(((56.0 * s11a8) + (8.0 * abs(s11a9)))) - 0.5));
float s11d1 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s11d0)) * s11ce) * s11cf) * s11ba);
float s11d2 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s119f)) * s11cf) * s1134);
(s1132 *= ((1.0 - (0.379999995 * s11d1)) + (0.100000001 * s11bb)));
(s1132 += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s11d2));
(sc9e *= (1.0 - (0.340000004 * s11d1)));
float s13e2 = {0};
if (s11bd)
{
(s13e2 = 0.74000001);
}
else
{
(s13e2 = 0.860000014);
}
(sc9c = lerp(sc9c, ((s13e2 + (0.0500000007 * s11bb)) - (0.119999997 * s11d1)), s1134));
(sca1 += ((0.000230000005 * s11bb) - (0.000850000011 * s11d1)));
}
else
{
float s11d3 = ((0.25 - abs((frac(((242.0 * s119f) + (15.0 * s11a9))) - 0.5))) * s11b9);
(s1132 *= ((1.0 + (0.180000007 * s11d3)) + (0.0649999976 * s11bb)));
(sc9c = lerp(sc9c, ((0.50999999 + (0.0649999976 * s11bc)) + (0.115000002 * s11d3)), s1134));
(sca1 += (0.000300000014 * s11d3));
}
}
}
}
float s11d4 = ((f_onde(vec2_ctor(((s11a8 * 62.0) + (s119f * 21.0)), ((s11a9 * 74.0) + (s119f * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s11a8 * 171.0) - (s119f * 60.0)), ((s11a9 * 160.0) + (s119f * 214.0)))) * 0.379999995));
float s11d5 = ((smoothstep(0.0489999987, 0.00600000005, (s119f + (0.0340000018 * (s11d4 - 0.5)))) * smoothstep(0.560000002, 0.689999998, s11d4)) * step(0.00150000001, s119f));
(s1132 = lerp(s1132, float3(0.779999971, 0.829999983, 0.899999976), (s11d5 * 0.779999971)));
(sc9c = lerp(sc9c, 0.860000014, s11d5));
(sc9d *= (1.0 - s11d5));
(sca1 += ((s11d5 * 0.000600000028) * s11ab));
if (s11a3)
{
(s1132 *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s119f))));
}
}
else
{
if ((s112f == 20))
{
float s11d6 = (_uvUvp.x * 32.0);
float s11d7 = floor(s11d6);
float s11d8 = clamp(((frac(s11d6) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s11d9 = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s11da = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s11db = (_uvChi.x - (s11da * 5.0));
float3 s11dc = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s11da * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s11dc = max(s11dc, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s13e3 = (s11db > 0.5);
if (s13e3)
{
(s13e3 = (s11db < 1.5));
}
if (s13e3)
{
(s1132 = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s11d8 * 22.0)))))));
(sc9c = 0.800000012);
}
else
{
float s11dd = step(1.5, s11da);
float s11de = floor((s11d7 / 8.0));
float s13e4 = {0};
if ((s11de < 0.5))
{
(s13e4 = 5.0);
}
else
{
float s13e5 = {0};
if ((s11de < 1.5))
{
(s13e5 = 12.0);
}
else
{
float s13e6 = {0};
if ((s11de < 2.5))
{
(s13e6 = 34.0);
}
else
{
(s13e6 = 64.0);
}
(s13e5 = s13e6);
}
(s13e4 = s13e5);
}
float s11df = s13e4;
float s11e0 = step(1.5, s11de);
float s11e1 = ((s11d8 * s11df) + (((s11d8 * (1.0 - s11d8)) * s11df) * ((0.135000005 * sin((((s11d9 * (7.0 + (s11dd * 2.0))) + s11d7) + (2.5999999 * s11d8)))) + ((s11e0 * 0.0500000007) * sin((((s11d9 * 13.0) + (s11d8 * 9.0)) + (s11d7 * 2.0)))))));
float s11e2 = floor(s11e1);
float s11e3 = f_caso(vec2_ctor((s11e2 + 0.5), (s11d7 + 0.5)));
float s11e4 = f_caso(vec2_ctor(((s11d7 * 3.0) + 1.5), (s11e2 + 7.5)));
float s11e5 = max(fwidth(s11e1), 0.00100000005);
float s11e6 = f_caso(vec2_ctor((floor((s11e1 / 5.0)) + 0.5), (s11d7 + 9.5)));
float s11e7 = step(floor((_uvUvp.y * 16.0)), 0.5);
float s11e8 = (s1134 * (1.0 - smoothstep(0.5, 1.39999998, s11e5)));
if ((s11da == 2.0))
{
float s11e9 = (s1134 * (1.0 - s11e8));
(s11e3 = lerp(s11e3, (0.349999994 + (0.300000012 * frac((s11d7 * 0.617999971)))), (0.730000019 * s11e9)));
(s11e4 = lerp(s11e4, 0.5, (0.519999981 * s11e9)));
}
if ((s1133 < 14.0))
{
float s11ea = max(fwidth(s11d9), 0.00400000019);
float s11eb = smoothstep(lerp(0.550000012, 0.219999999, s11e7), 1.0, s11d9);
float s11ec = smoothstep(0.289999992, 0.50999999, abs((s11d8 - 0.5)));
float s13e7 = {0};
if ((s11dd > 0.5))
{
(s13e7 = (0.460000008 + (0.540000021 * s11e3)));
}
else
{
(s13e7 = (0.660000026 + (0.340000004 * s11e3)));
}
float s11ed = (clamp((((lerp(s13e7, (1.0 - (0.460000008 * ((0.349999994 * s11e3) + (0.649999976 * s11e6)))), s11e0) - s11d9) / s11ea) + 0.5), 0.0, 1.0) * clamp((((s11d9 - (lerp(lerp(0.159999996, 0.0700000003, s11e7), 0.300000012, ((step(1.5, s11da) * step(s11da, 2.5)) * step(0.5, s11de))) * s11e4)) / s11ea) + 0.5), 0.0, 1.0));
float s13e8 = {0};
if ((s11de < 0.5))
{
(s13e8 = 0.620000005);
}
else
{
float s13e9 = {0};
bool s13ea = (s11da > 1.5);
if (s13ea)
{
(s13ea = (s11da < 2.5));
}
if (s13ea)
{
(s13e9 = 0.340000004);
}
else
{
(s13e9 = 0.540000021);
}
(s13e8 = s13e9);
}
float s11ee = (s13e8 - ((lerp(0.460000008, 0.219999999, (step(1.5, s11da) * step(s11da, 2.5))) * max(max(s11eb, (s11ec * smoothstep(0.119999997, 0.5, s11d9))), ((s11e0 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s11d9)))) * (0.349999994 + lerp(s11e4, ((s11e6 * 0.600000024) + (s11e4 * 0.600000024)), s11e0))));
float s11ef = (((s11ee - abs((frac(s11e1) - 0.5))) / s11e5) + 0.5);
(s11ed *= lerp(lerp(1.0, min(1.0, (2.0 * s11ee)), s1134), clamp(s11ef, 0.0, 1.0), s11e8));
if ((s11ed < 0.119999997))
{
discard;
}
(s1031 = smoothstep(0.119999997, 0.75, s11ed));
}
float s13eb = {0};
bool s13ec = (s11da > 1.5);
if (s13ec)
{
(s13ec = (s11da < 2.5));
}
if (s13ec)
{
(s13eb = 0.720000029);
}
else
{
float s13ed = {0};
if ((s11de < 0.5))
{
(s13ed = 0.74000001);
}
else
{
(s13ed = 0.360000014);
}
(s13eb = s13ed);
}
float s13ee = {0};
if ((s11db > 2.5))
{
(s13ee = 1.20000005);
}
else
{
float s13ef = {0};
if ((s11db > 1.5))
{
(s13ef = 0.720000029);
}
else
{
(s13ef = 1.0);
}
(s13ee = s13ef);
}
float s149d = (abs((frac(s11e1) - 0.5)) * 2.0);
(s1132 = ((((((s11dc * lerp(lerp(s13eb, 0.899999976, s11e7), 1.0, smoothstep(0.0, 0.419999987, s11d9))) * lerp(1.0, (0.620000005 + (0.75999999 * s11e3)), (0.25 + (0.75 * s11e8)))) * lerp(1.0, (0.74000001 + (0.519999981 * s11e6)), (s11e0 * (0.400000006 + (0.600000024 * s1134))))) * (1.0 - ((0.300000012 * s11e8) * (s149d * s149d)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s11e1 * 0.449999988) * 11.0) / s11df) + s11d7), (s11d9 * 9.0)))))) * s13ee));
(s1132 += ((s11dc * 0.100000001) * smoothstep(0.550000012, 1.0, s11d9)));
float s13f0 = {0};
bool s13f1 = (s11db > 1.5);
if (s13f1)
{
(s13f1 = (s11db < 2.5));
}
if (s13f1)
{
(s13f0 = 0.449999988);
}
else
{
(s13f0 = 1.0);
}
(s1030 = ((s13f0 * smoothstep(0.0199999996, 0.300000012, s11d9)) * (0.600000024 + (0.800000012 * s11e3))));
(sc9c = 0.680000007);
{
float s11f0 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s11f0 > 0.00999999978))
{
float s13f2 = {0};
bool s13f3 = (s11da > 1.5);
if (s13f3)
{
(s13f3 = (s11da < 2.5));
}
if (s13f3)
{
(s13f2 = 1.0);
}
else
{
(s13f2 = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s11f1 = ((s13f2 * s11f0) * smoothstep(0.300000012, 0.949999988, ((s11d9 + (0.5 * (s11e3 - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s1132 = lerp(s1132, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s11f1)));
(s1030 *= (1.0 - s11f1));
}
}
(sc9e = lerp(lerp(0.449999988, 0.949999988, s11e7), 1.0, smoothstep(0.0, 0.5, s11d9)));
float3 s11f2 = f_fibraCapelli(s11d8, s11d9, s11d7, s11e8, s11dd, s11df);
(s1132 *= (s11f2.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s11d9)), s1134)));
if ((s11da == 2.0))
{
float s11f3 = smoothstep(0.200000003, 0.699999988, dot(s11dc, float3(0.213, 0.714999974, 0.0719999969)));
float s11f4 = max(s1132.x, max(s1132.y, s1132.z));
float s11f5 = smoothstep(0.0199999996, 0.300000012, s11d9);
float s11f6 = smoothstep(0.579999983, 0.980000019, s11d9);
(s1132 *= lerp(1.0, ((0.779999971 + (0.219999999 * s11f5)) / (1.0 + (0.670000017 * max(0.0, (s11f4 - 0.400000006))))), s1134));
(s1030 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s11f3) * (1.0 - (0.419999987 * s11f6))), s1134));
(sc9c += (0.0799999982 * s1134));
(s1031 *= lerp(1.0, ((0.600000024 + (0.400000006 * s11f5)) * (1.0 - (0.319999993 * s11f6))), s1134));
}
bool s13f4 = (s11db > 3.5);
if (s13f4)
{
(s13f4 = (s11da == 1.0));
}
if (s13f4)
{
(s1132 *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s11d9)));
(sc9c = 0.75999999);
(s1030 *= 0.25999999);
}
(s102e = vec3_ctor(((frac(s11e1) - 0.5) + s11f2.y), ((s11e3 - 0.5) + s11f2.z), s11e8));
}
}
else
{
if ((s112f == 6))
{
float3 s11f7 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s11f8 = f_tinta(0.0);
float s11f9 = ((s11f7.y * 0.949999988) + ((s11f7.x - 0.5) * 1.5));
bool s13f5 = (s1133 < 14.0);
if (s13f5)
{
(s13f5 = (s11f9 < 0.340000004));
}
if (s13f5)
{
discard;
}
{
float s11fa = f_grezza(56.0).w;
bool s13f6 = (s11fa > 0.200000003);
if (s13f6)
{
(s13f6 = (s11fa < 0.5));
}
if (s13f6)
{
float s13f7 = {0};
if ((s11fa > 0.349999994))
{
(s13f7 = 1.24000001);
}
else
{
(s13f7 = 1.0);
}
float s11fb = s13f7;
float s11fc = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s11fb));
if ((abs((_uvRest.y - s11fc)) < (0.0329999998 * s11fb)))
{
discard;
}
}
bool s13f8 = (s11fa > 0.5);
if (s13f8)
{
float s13f9 = {0};
if ((s11fa > 0.899999976))
{
(s13f9 = 1.64999998);
}
else
{
(s13f9 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s13f8 = (_uvRest.y > s13f9));
}
if (s13f8)
{
discard;
}
}
{
float s11fd = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s11fe = ((f_onde(vec2_ctor((s11fd * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s11fd * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s11f7.x = lerp(s11f7.x, clamp(((s11f7.x * 0.550000012) + (s11fe * 0.550000012)), 0.0, 1.0), s1134));
}
(s1132 = ((s11f8.xyz * ((0.200000003 + ((1.54999995 * s11f7.x) * s11f7.x)) + (0.150000006 * s11f7.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(sc9c = lerp(0.620000005, 0.460000008, s11f7.x));
(sc9f = 0.349999994);
(sca1 = ((s11f7.x * 0.00219999999) * s1134));
(sc9e *= (0.449999988 + (0.550000012 * s11f7.x)));
}
else
{
float3 s11ff = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s112e, 7)))).xyz;
float4 s1200 = f_tinta(0.0);
if (s1130)
{
float3 s1201 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s1200 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s1202 = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s1200.xyz = lerp(s1200.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s1201 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s1202)), smoothstep(1.04999995, 0.850000024, (length(((s1201 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s1202)))));
(s1200.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s1201 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s1132 = s1200.xyz);
(sc9c = s1200.w);
bool s1203 = (s112e < 6);
bool s13fa = s1139;
if (s13fa)
{
(s13fa = (s112e < 2));
}
if (s13fa)
{
(s11ff.y = 0.0);
}
float s13fb = {0};
if ((s112f == 15))
{
(s13fb = 0.620000005);
}
else
{
(s13fb = 1.0);
}
(sc9b = s13fb);
float4 s1204 = f_tinta(1.0);
float4 s1205 = f_tinta(2.0);
float4 s1206 = f_tinta(3.0);
if ((s112f == 2))
{
bool s13fc = (s112e == 2);
if (s13fc)
{
(s13fc = (_uvUvp.y > 0.977999985));
}
bool s1207 = s13fc;
bool s13fe = (s112e == 2);
if (s13fe)
{
(s13fe = (_uvUvp.y > 0.644999981));
}
bool s13fd = s13fe;
if (s13fd)
{
(s13fd = (!s1207));
}
bool s1208 = s13fd;
float s1209 = abs(_uvRest.x);
float2 s13ff = {0, 0};
if ((s112e == 2))
{
float2 s1400 = {0, 0};
if (s1208)
{
(s1400 = vec2_ctor((atan_emu((((s1209 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s1209) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s1209))));
}
else
{
(s1400 = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s13ff = s1400);
}
else
{
(s13ff = (_uvRest.xy * 11.0));
}
float2 s120a = s13ff;
bool s1401 = s1207;
if (s1401)
{
(s1401 = (_uvUvp.x > 0.119999997));
}
if (s1401)
{
(s120a += float2(0.310000002, 0.430000007));
}
float2 s120b = frac(s120a);
float2 s120c = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s120b) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s120b));
float2 s120d = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s120b) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s120b));
float s120e = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s1135.x + s1135.y) * 0.219999999))))), s1134);
(s1132 = lerp(s1132, s1204.xyz, ((0.5 * s120c.x) * s120e)));
(s1132 = lerp(s1132, s1204.xyz, ((0.5 * s120c.y) * (1.79999995 - s120e))));
(s1132 = lerp(s1132, s1205.xyz, (0.600000024 * max(s120d.x, s120d.y))));
}
else
{
if ((s112f == 3))
{
bool s1402 = (s112e == 2);
if (s1402)
{
(s1402 = (_uvUvp.y > 0.644999981));
}
bool s120f = s1402;
float s1210 = abs(_uvRest.x);
float s1211 = ((((s1210 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s1403 = {0};
if (s120f)
{
(s1403 = lerp(_uvRest.y, (1.42999995 - s1211), smoothstep(0.0, 0.075000003, (s1211 + 0.0120000001))));
}
else
{
(s1403 = _uvRest.y);
}
float s1212 = s1403;
float s1213 = (atan_emu((((s1210 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s1211 * 0.149000004))) * 0.636600018);
float s1214 = step(abs((s1212 - 1.34000003)), 0.0549999997);
float s1215 = (step(abs((s1212 - 1.26199996)), 0.00999999978) + step(abs((s1212 - 1.41799998)), 0.00999999978));
float s1404 = {0};
if (s120f)
{
(s1404 = (s1213 + 0.5));
}
else
{
(s1404 = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s1216 = vec2_ctor(s1404, (((s1212 - 1.34000003) / 0.109999999) + 0.5));
float s1217 = (s1214 * f_norve(s1216));
(s1217 = max(s1217, (s1215 * step(0.5, frac(((s1216.x * 6.0) + (step(0.5, frac((s1212 * 100.0))) * 0.5)))))));
float s1405 = {0};
if (s120f)
{
(s1405 = (s1213 * 3.0));
}
else
{
(s1405 = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s1218 = (((1.0 - s1214) * step(length((frac(vec2_ctor(s1405, (s1212 * 24.0))) - 0.5)), 0.109999999)) * step(s1212, 1.24000001));
(s1132 = lerp(s1132, s1204.xyz, clamp((s1217 + s1218), 0.0, 1.0)));
(s1132 = lerp(s1132, s1205.xyz, (s1215 * (1.0 - s1217))));
}
else
{
if ((s112f == 4))
{
float s1219 = (_uvRest.y + (_uvRest.x * 0.550000012));
float s121a = frac(((s1219 * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s1406 = {0, 0, 0};
if ((s121a < 0.300000012))
{
(s1406 = s1200.xyz);
}
else
{
float3 s1407 = {0, 0, 0};
if ((s121a < 0.5))
{
(s1407 = s1204.xyz);
}
else
{
float3 s1408 = {0, 0, 0};
if ((s121a < 0.620000005))
{
(s1408 = s1205.xyz);
}
else
{
float3 s1409 = {0, 0, 0};
if ((s121a < 0.800000012))
{
(s1409 = s1206.xyz);
}
else
{
(s1409 = s1200.xyz);
}
(s1408 = s1409);
}
(s1407 = s1408);
}
(s1406 = s1407);
}
(s1132 = s1406);
float s121b = (step(0.800000012, s121a) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s1132 = lerp(s1132, s1205.xyz, s121b));
}
else
{
if ((s112f == 12))
{
float2 s121c = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s121d = floor(s121c);
float2 s121e = ((frac(s121c) - 0.5) - ((vec2_ctor(f_caso(s121d), f_caso((s121d + 9.0))) - 0.5) * 0.5));
float s121f = length(s121e);
float s1220 = atan_emu(s121e.y, s121e.x);
float s1221 = smoothstep(0.0199999996, -0.0199999996, ((s121f - 0.200000003) - (0.0599999987 * cos((s1220 * 5.0)))));
(s1132 = lerp(s1132, s1205.xyz, (s1221 * 0.899999976)));
(s1132 = lerp(s1132, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s121f)));
}
else
{
if ((s112f == 13))
{
float2 s1222 = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s1223 = ((f_onde(s1222) * 0.699999988) + (f_onde((s1222 * 2.29999995)) * 0.300000012));
(s1132 = lerp(s1132, s1204.xyz, smoothstep(0.5, 0.519999981, s1223)));
}
else
{
if ((s112f == 14))
{
float2 s1224 = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s1225 = floor(s1224);
float2 s1226 = (frac(s1224) - 0.5);
float s1227 = length((s1226 + ((vec2_ctor(f_caso(s1225), f_caso((s1225 + 3.0))) - 0.5) * 0.400000006)));
(s1132 = lerp(s1132, s1204.xyz, ((smoothstep(0.400000006, 0.340000004, s1227) * smoothstep(0.159999996, 0.219999999, s1227)) * step(0.25, (f_caso((s1225 + 5.0)) + (0.300000012 * sin((atan_emu(s1226.y, s1226.x) * 3.0))))))));
(s1132 = lerp(s1132, ((s1205.xyz * 0.600000024) + (s1132 * 0.300000012)), smoothstep(0.200000003, 0.140000001, s1227)));
}
else
{
if ((s112f == 16))
{
(s1132 = lerp(s1132, s1204.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s140a = s1203;
if (s140a)
{
(s140a = (s112f != 5));
}
if (s140a)
{
bool s1228 = (s112e == 5);
bool s1229 = (s112e == 2);
bool s140e = (!s1229);
if (s140e)
{
(s140e = (!s1228));
}
bool s140d = s140e;
if (s140d)
{
(s140d = (s112f != 4));
}
bool s140c = s140d;
if (s140c)
{
(s140c = (s112f != 13));
}
bool s140b = s140c;
if (s140b)
{
(s140b = (s112f != 14));
}
if (s140b)
{
(s1132 = lerp(s1132, s1204.xyz, smoothstep(0.400000006, 0.600000024, s11ff.x)));
}
if (s1228)
{
(s102f = f_dirndl(s1132, s1204.xyz, s1206.xyz, s1134));
if ((_uvRest.y > 0.99000001))
{
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.800000012));
(sc9e = lerp(sc9e, 1.0, 0.699999988));
}
}
else
{
if ((!s1229))
{
(s1132 = lerp(s1132, s1205.xyz, smoothstep(0.400000006, 0.600000024, s11ff.y)));
}
}
bool s1412 = s1229;
if (s1412)
{
(s1412 = (_uvUvp.y < 0.977999985));
}
bool s1411 = s1412;
if (s1411)
{
(s1411 = (s1206.w > 0.0199999996));
}
bool s1410 = s1411;
if (s1410)
{
(s1410 = (_uvRest.y < 1.53999996));
}
bool s140f = s1410;
if (s140f)
{
(s140f = (abs(_uvRest.x) < 0.170000002));
}
if (s140f)
{
float s122a = abs(_uvRest.x);
float s1413 = {0};
if ((_uvRest.z > 0.0))
{
(s1413 = 0.0879999995);
}
else
{
(s1413 = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s122b = s1413;
float s122c = max(fwidth(s122a), 0.00039999999);
float s122d = smoothstep((0.0175000001 + s122c), (0.0175000001 - s122c), abs((s122a - s122b)));
float s122e = max(fwidth(_uvRest.y), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s122d = max(s122d, (smoothstep((0.0189999994 + s122e), (0.0189999994 - s122e), abs((_uvRest.y - 1.28499997))) * step(s122a, 0.0879999995))));
}
float s122f = (((smoothstep(0.0144999996, 0.0135000004, abs((s122a - s122b))) * smoothstep(0.0115, 0.0125000002, abs((s122a - s122b)))) * s1134) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s1132 = lerp(s1132, ((s1206.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s122f))), s122d));
(sc9c = lerp(sc9c, 0.5, s122d));
(sca1 += (s122d * 0.00159999996));
}
else
{
bool s1415 = s1229;
if (s1415)
{
(s1415 = (s112f == 2));
}
bool s1414 = s1415;
if (s1414)
{
(s1414 = (s11ff.y > 0.5));
}
if (s1414)
{
(s1132 *= 0.800000012);
}
}
bool s1416 = (s112e == 1);
if (s1416)
{
(s1416 = (s11ff.z > 0.5));
}
if (s1416)
{
(s1132 = (s1204.xyz * 0.699999988));
}
}
bool s1418 = (s112f == 1);
if ((!s1418))
{
(s1418 = (s112f == 3));
}
bool s1417 = s1418;
if ((!s1417))
{
bool s141b = (s112e == 7);
if (s141b)
{
(s141b = (s112f == 0));
}
bool s141a = s141b;
if (s141a)
{
(s141a = (_uvChi.x > 34.5));
}
bool s1419 = s141a;
if (s1419)
{
(s1419 = (_uvChi.x < 39.5));
}
(s1417 = s1419);
}
if (s1417)
{
float2 s1230 = (s1135 * float2(0.200000003, 0.239999995));
float s1231 = abs((frac(s1230.x) - 0.5));
float s1232 = (sqrt(max(0.0, (0.25 - (s1231 * s1231)))) * (0.699999988 + (0.300000012 * sin(((s1230.y + (s1231 * 1.39999998)) * 6.28299999)))));
(sca1 = (((s1232 * 0.00159999996) * s1134) * step(float_ctor_int(s112e), 6.0)));
(s1132 *= lerp(1.0, (0.720000029 + (0.620000005 * s1232)), s1134));
(sc9c = 0.920000017);
(sc9f = 0.550000012);
}
else
{
if ((s112f == 5))
{
float s1233 = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s1234 = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s112e < 6))
{
(s1132 = lerp(s1132, s1204.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s112e), 2.0))));
}
(s1132 *= lerp(0.949999988, ((0.5 + (0.550000012 * s1233)) + (0.349999994 * s1234)), ((s1134 * 0.600000024) + 0.400000006)));
(sca1 = (((s1233 * 0.00200000009) + (s1234 * 0.00300000003)) * s1134));
(sc9c = 0.970000029);
(sc9f = 1.0);
(sca0.xy = lerp(sca0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s112f == 11))
{
float s1235 = ((f_onde((s1135 * 0.159999996)) * 0.600000024) + (f_onde((s1135 * 0.449999988)) * 0.400000006));
(s1132 *= (0.75 + (0.400000006 * s1235)));
(sca1 = ((s1235 * 0.000600000028) * s1134));
(sc9c = (0.620000005 + (0.200000003 * s1235)));
float s141c = {0};
if ((s112e == 4))
{
(s141c = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s141c = 0.0);
}
float s1236 = s141c;
(s1132 *= (1.0 + (0.0 * s1236)));
bool s141d = (s112e == 4);
if (s141d)
{
(s141d = (_uvChi.x == 20.0));
}
if (s141d)
{
f_cuoioGente(s1132, max(fwidth(s1135.x), fwidth(s1135.y)), s1134);
}
}
else
{
if ((s112f == 17))
{
(sc9c = 0.949999988);
(sc9f = 0.5);
float s1237 = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s1132 *= (0.879999995 + (0.200000003 * s1237)));
(sca1 = ((s1237 * 0.00039999999) * s1134));
}
else
{
float4 s1238 = f_grezza(59.0);
float s1239 = {0};
float s123a = step(0.5, s1238.z);
float s123b = max(fwidth(s1135.x), fwidth(s1135.y));
float s123c = (1.0 - smoothstep(0.280000001, 0.75, s123b));
float s123d = (1.0 - smoothstep(1.20000005, 4.0, s123b));
float s123e = f_onde((s1135 * 0.0350000001));
float s123f = ((f_onde((s1135 * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s1135 * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s1240 = (1.0 - (abs(((f_onde(((s1135 * 0.061999999) + 3.0)) + (0.5 * f_onde((s1135 * 0.150000006)))) - 0.75)) * 1.60000002));
float s1241 = sin(((s1135.x + s1135.y) * 3.5999999));
float s1242 = max(smoothstep(0.419999987, 0.469999999, abs((frac((s1135.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s1135.y / 6.0)) - 0.5))));
if ((s112f == 15))
{
(sca1 = ((((0.000479999988 * s1240) * s123d) + (0.000300000014 * f_onde((s1135 * 0.219999999)))) * s1134));
(sc9c = (0.620000005 + (0.119999997 * (s123f - 0.5))));
(sc9f = 0.119999997);
(s1239 = (((0.899999976 + (0.159999996 * s123e)) * (1.0 + ((s1241 * 0.0700000003) * s123c))) * lerp(1.0, (0.899999976 + (0.200000003 * s123f)), s123d)));
}
else
{
(sca1 = ((((lerp((s1241 * 5.99999985e-05), (s1242 * 9.99999975e-05), s123a) * s123c) + ((lerp(0.000220000002, 0.000620000006, s123a) * s1240) * s123d)) + (0.000549999997 * f_onde((s1135 * float2(0.0500000007, 0.0340000018))))) * s1134));
(s1239 = (((0.899999976 + (0.159999996 * s123e)) * lerp(1.0, (0.800000012 + (0.400000006 * s123f)), (s123d * 0.800000012))) * (1.0 + (lerp((s1241 * 0.100000001), ((-s1242) * 0.129999995), s123a) * s123c))));
(sc9c = clamp((max(sc9c, lerp(0.819999993, 0.699999988, s123a)) + (0.100000001 * (s123f - 0.5))), 0.600000024, 0.949999988));
(sc9f = lerp(0.300000012, 0.100000001, s123a));
}
bool s141f = (s112e < 2);
if (s141f)
{
(s141f = (_uvChi.x == 15.0));
}
bool s141e = s141f;
if (s141e)
{
bool s1420 = (s112f == 0);
if ((!s1420))
{
(s1420 = (s112f == 15));
}
(s141e = s1420);
}
if (s141e)
{
f_giaccaNeve_int(s1132, s1200.xyz, s1204.xyz, s1206.xyz, (int_ctor(((s1238.w * 255.0) + 0.5)) - 1), (s112f == 15), (s123a > 0.5), s123b, s1134, s123f, s1240, smoothstep(0.400000006, 0.600000024, s11ff.y));
}
bool s1422 = (s112e == 2);
if (s1422)
{
(s1422 = (_uvChi.x == 15.0));
}
bool s1421 = s1422;
if (s1421)
{
bool s1423 = (s112f == 0);
if ((!s1423))
{
(s1423 = (s112f == 2));
}
(s1421 = s1423);
}
if (s1421)
{
float4 s1243 = f_grezza(19.0);
int s1244 = int_ctor(((s1243.w * 255.0) + 0.5));
if ((_uvUvp.y > 0.977999985))
{
f_collettoGente(s1132, (_uvUvp.x > 0.5), s123b, s1134);
}
else
{
bool s1424 = (s1244 > 0);
if (s1424)
{
(s1424 = (s1244 < 4));
}
if (s1424)
{
f_camiciaGente_int(s1132, f_lin_float4(s1243), s1244, s123b, s1134, (s1206.w > 0.0199999996));
}
}
}
bool s1426 = (s112e == 3);
if (s1426)
{
(s1426 = (_uvChi.x == 25.0));
}
bool s1425 = s1426;
if (s1425)
{
bool s1428 = (s112f == 0);
if ((!s1428))
{
(s1428 = (s112f == 4));
}
bool s1427 = s1428;
if ((!s1427))
{
(s1427 = (s112f == 19));
}
(s1425 = s1427);
}
if (s1425)
{
float4 s1245 = f_grezza(29.0);
int s1429 = {0};
if ((s112f == 0))
{
(s1429 = (int_ctor(((s1245.w * 255.0) + 0.5)) - 1));
}
else
{
(s1429 = -1);
}
int s1246 = s1429;
if ((s1246 < 7))
{
f_calzoniNeve_int(s1132, s1200.xyz, f_lin_float4(s1245), s1246, s123b, s1134, s123f);
}
}
(s1132 *= s1239);
}
}
}
}
if (s1130)
{
float3 s1247 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s1248 = length(((s1247 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s1249 = length(((s1247 - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s124a = max((abs((s1247.x - 0.00899999961)) / 0.00850000046), max((abs((s1247.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s1247.z) / 0.00100000005)));
bool s142a = (s1248 < 1.0);
if ((!s142a))
{
(s142a = (s1249 < 1.0));
}
if (s142a)
{
(s1132 = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s142b = {0};
if ((s1248 < 1.0))
{
(s142b = 0.0599999987);
}
else
{
(s142b = 0.319999993);
}
(sc9c = s142b);
(sca1 = 0.0);
(sc9f = 0.0);
}
else
{
if ((s124a < 1.0))
{
(s1132 = f_lin_float4(f_grezza(39.0)));
(sc9c = 0.300000012);
(sca1 = 0.0);
(sc9f = 0.0);
}
}
}
if ((s112e == 5))
{
(sca1 += s102f);
}
bool s142c = s1138;
if (s142c)
{
(s142c = (_uvCav > -5.0));
}
if (s142c)
{
float s142d = {0};
if ((_uvChi.x > 45.5))
{
(s142d = 0.400000006);
}
else
{
(s142d = 1.0);
}
float s124b = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s142d, _uvCopre.z);
(sc9e *= lerp(0.349999994, 1.0, s124b));
(s1132 *= lerp(0.550000012, 1.0, s124b));
}
bool s142e = s1138;
if (s142e)
{
(s142e = (s1134 > 0.00999999978));
}
if (s142e)
{
(sca1 += f_cappuccio(s1132, (_uvChi.x - 45.0), (s112f == 15), s1134));
}
bool s1432 = (_uvChi.x >= 15.0);
if (s1432)
{
(s1432 = (_uvChi.x <= 25.0));
}
bool s1431 = s1432;
if ((!s1431))
{
(s1431 = (_uvChi.x == 45.0));
}
bool s1430 = s1431;
if (s1430)
{
(s1430 = (s112e < 6));
}
bool s142f = s1430;
if (s142f)
{
(s142f = (s112f != 5));
}
if (s142f)
{
float s1433 = {0};
if ((_uvChi.x == 25.0))
{
(s1433 = 0.850000024);
}
else
{
(s1433 = 0.800000012);
}
float s124c = s1433;
float s1434 = {0};
if ((s112f == 15))
{
(s1434 = 0.720000029);
}
else
{
(s1434 = s124c);
}
(sc9c = max(sc9c, s1434));
}
if ((s112f == 19))
{
float3 s124d = (s1205.xyz * (0.879999995 + (0.219999999 * f_onde((s1135 * 0.5)))));
float s124e = abs(_uvRest.x);
float s124f = _uvRest.y;
bool s1435 = (s112e != 13);
if (s1435)
{
(s1435 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s1435)
{
(s1132 = f_mimeticaGente(s1132, s1204.xyz));
}
bool s1436 = (s112e == 0);
if (s1436)
{
(s1436 = (_uvCav < 1.01999998));
}
if (s1436)
{
bool s1250 = (_uvUvp.y > 0.644999981);
bool s1437 = (_uvRest.z > 0.0);
if (s1437)
{
(s1437 = (!s1250));
}
bool s1251 = s1437;
float s1252 = ((((s124e - 0.209999993) * 0.694999993) - ((s124f - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s1438 = {0};
if (s1250)
{
(s1438 = (0.075000003 - s1252));
}
else
{
(s1438 = -1.0);
}
float s1253 = s1438;
float s1439 = {0};
if (s1250)
{
(s1439 = abs((s1252 - 0.204999998)));
}
else
{
(s1439 = abs((s124f - 1.27499998)));
}
float s1254 = s1439;
float s1255 = max(fwidth(s1253), 0.000300000014);
float s1256 = max(fwidth(s1254), 0.000300000014);
(s1132 = lerp(s1132, (s1204.xyz * (0.899999976 + (0.159999996 * f_onde((s1135 * 0.0350000001))))), smoothstep((-s1255), s1255, s1253)));
bool s143a = (!s1250);
if (s143a)
{
(s143a = (s124f < 1.24000001));
}
if (s143a)
{
float s1257 = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s1132 = lerp(s1132, s1204.xyz, (smoothstep(s1255, (-s1255), s1257) * step(0.100000001, s124e))));
}
(s1132 = lerp(s1132, s124d, smoothstep((0.00319999992 + s1255), (0.00319999992 - s1255), abs(s1253))));
(sca1 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s1253))) * s1134));
(s1132 = lerp(s1132, s124d, smoothstep((0.0199999996 + s1256), (0.0199999996 - s1256), s1254)));
float s1258 = smoothstep((0.00499999989 + s1256), (0.00499999989 - s1256), abs((s1254 - 0.0274999999)));
(s1132 = lerp(s1132, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s1135.x + s1135.y) * 0.5)))))), s1258));
(sc9c = lerp(sc9c, 0.340000004, s1258));
(sc9b *= (1.0 - s1258));
(sc9f *= (1.0 - s1258));
float s1259 = abs((s1254 - 0.0170000009));
float s125a = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s1256), s1259));
float s125b = (1.0 - smoothstep(0.000699999975, 0.00300000003, s1256));
float s125c = ((s125a * s125b) * step(0.370000005, frac((s1135.x / 3.79999995))));
(sca1 += (((0.000520000001 * s125c) - (0.000300000014 * s125a)) * s1134));
(s1132 = ((s1132 * (1.0 - ((0.319999993 * s125a) * s125b))) + (s125c * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s1251)
{
float2 s125d = vec2_ctor((s124e - 0.112000003), (s124f - 1.21200001));
float2 s125e = (abs(s125d) - float2(0.0460000001, 0.0209999997));
float2 s125f = (abs(vec2_ctor((s124e - 0.118000001), (s124f - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s1260 = min(abs(max(s125e.x, s125e.y)), abs(max(s125f.x, s125f.y)));
float s1261 = min(max(s125e.x, s125e.y), max(s125f.x, s125f.y));
(s1132 *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s1260))));
(sca1 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s1261)) * s1134));
(s1132 = lerp(s1132, ((s1132 * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s1261 + 0.00449999981))) * step(0.400000006, frac(((s1135.x + s1135.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max(fwidth(s1135.x), fwidth(s1135.y)))))));
float2 s1262 = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s1263 = max(abs(s1262.x), abs(s1262.y));
float s1264 = max(fwidth(s1262.x), fwidth(s1262.y));
if ((s1263 < 1.10000002))
{
int s1265 = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s1266 = (s1204.xyz * 0.600000024);
float s1267 = (((s1262.y - 0.620000005) + (abs(s1262.x) * 0.419999987)) / -0.340000004);
float s1268 = (((step(0.0, s1267) * step(s1267, float_ctor_int(s1265))) * step(abs(s1262.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s1267) - 0.419999987))));
(s1266 = lerp(s1266, float3(0.74000001, 0.75, 0.769999981), s1268));
(s1266 = lerp(s1266, s124d, smoothstep((0.860000014 - s1264), 0.860000014, s1263)));
(s1132 = lerp(s1132, s1266, smoothstep((1.0 + s1264), (1.0 - s1264), s1263)));
(sca1 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s1263)) * s1134));
}
}
bool s143b = s1250;
if (s143b)
{
(s143b = ((((s124e - 0.209999993) * 0.703000009) + ((s124f - 1.42799997) * 0.694999993)) > 0.0));
}
if (s143b)
{
float2 s1269 = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s1252)), float2(0.0, -0.129999995), 0.519999981);
float s126a = smoothstep(0.25, 0.75, s1269.x);
(s1132 = lerp(s1132, float3(0.779999971, 0.790000021, 0.800000012), s126a));
(s1132 = lerp(s1132, s124d, (smoothstep(0.25, 0.75, s1269.y) * (1.0 - s126a))));
}
}
else
{
bool s143c = (s112e == 3);
if (s143c)
{
(s143c = (_uvCav < 1.01999998));
}
if (s143c)
{
float s126b = abs((_uvRest.z + 0.0120000001));
float s126c = max(fwidth(s126b), 0.000300000014);
float s126d = (smoothstep(0.0219999999, 0.0, (abs((s124f - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s1132 = lerp(s1132, (s1204.xyz * 0.800000012), (s126d * 0.800000012)));
(s1132 = lerp(s1132, s124d, (smoothstep((0.0209999997 + s126c), (0.0209999997 - s126c), s126b) * step(0.129999995, s124e))));
}
}
bool s143e = (s112e == 0);
if ((!s143e))
{
(s143e = (s112e == 3));
}
bool s143d = s143e;
if (s143d)
{
(s143d = (_uvCav < 1.01999998));
}
if (s143d)
{
f_divisaGente_int(s1132, s112e, max(fwidth(s1135.x), fwidth(s1135.y)), s1134);
}
}
bool s1441 = (s112e == 0);
if ((!s1441))
{
(s1441 = (s112e == 1));
}
bool s1440 = s1441;
if ((!s1440))
{
(s1440 = (s112e == 3));
}
bool s143f = s1440;
if (s143f)
{
bool s1443 = (s112f == 0);
if ((!s1443))
{
(s1443 = (s112f == 15));
}
bool s1442 = s1443;
if ((!s1442))
{
(s1442 = (s112f == 19));
}
(s143f = s1442);
}
if (s143f)
{
int4 s126e = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s126e.x > 0))
{
int s126f = (s126e.x - 1);
float2 s1270 = {0.0, 0.0};
float s1271 = step(0.0, _uvRest.z);
float s1272 = abs(_uvRest.x);
if ((s112f != 19))
{
if ((s112e < 3))
{
float2 s1444 = {0, 0};
if ((s1272 > 0.234999999))
{
(s1444 = float2(0.0, 0.0));
}
else
{
float2 s1445 = {0, 0};
if ((s1271 > 0.5))
{
float s1446 = {0};
if ((s112f == 15))
{
(s1446 = 1.37600005);
}
else
{
(s1446 = 1.35099995);
}
(s1445 = f_scritta_int(s126f, _uvRest.xy, vec2_ctor(0.0790000036, s1446), 0.115999997));
}
else
{
float2 s1447 = {0, 0};
if ((s126e.y > 0))
{
float2 s1448 = {0, 0};
if ((s126e.y > 2))
{
(s1448 = float2(0.0, 1.36000001));
}
else
{
float2 s1449 = {0, 0};
if ((s126e.y > 1))
{
(s1449 = float2(0.0, 1.20500004));
}
else
{
(s1449 = float2(0.0, 1.41499996));
}
(s1448 = s1449);
}
float s144a = {0};
if ((s126e.y > 2))
{
(s144a = 0.400000006);
}
else
{
(s144a = 0.239999995);
}
(s1447 = f_scritta_int(s126f, vec2_ctor((-_uvRest.x), _uvRest.y), s1448, s144a));
}
else
{
(s1447 = float2(0.0, 0.0));
}
(s1445 = s1447);
}
(s1444 = s1445);
}
(s1270 = s1444);
}
else
{
if ((s1271 > 0.5))
{
(s1270 = f_scritta_int(s126f, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s112e == 0))
{
float2 s144b = {0, 0};
if ((s1272 > 0.234999999))
{
(s144b = float2(0.0, 0.0));
}
else
{
float2 s144c = {0, 0};
if ((s1271 > 0.5))
{
(s144c = f_scritta_int(s126f, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s144c = f_scritta_int(s126f, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s144b = s144c);
}
(s1270 = s144b);
}
}
float s144d = {0};
if ((s112e < 2))
{
(s144d = smoothstep(0.400000006, 0.600000024, s11ff.x));
}
else
{
(s144d = 0.0);
}
float s1273 = dot(lerp(s1200.xyz, s1204.xyz, s144d), float3(0.300000012, 0.550000012, 0.150000006));
float3 s144e = {0, 0, 0};
bool s144f = (s112f == 19);
if ((!s144f))
{
(s144f = (s1273 < 0.219999999));
}
if (s144f)
{
(s144e = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s144e = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s1274 = s144e;
float s1275 = smoothstep(0.25, 0.75, s1270.x);
(s1132 = lerp(s1132, s1274, s1275));
float3 s1450 = {0, 0, 0};
if ((s112f == 19))
{
(s1450 = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s1450 = s1274);
}
(s1132 = lerp(s1132, s1450, (smoothstep(0.25, 0.75, s1270.y) * (1.0 - s1275))));
(sc9c = lerp(sc9c, 0.419999987, s1275));
(sc9b *= (1.0 - (0.649999976 * s1275)));
(sca1 += ((s1275 * 0.000300000014) * s1134));
}
}
if (s1139)
{
float s1276 = clamp(_uvCav, 0.0, 1.0);
float s1277 = clamp((-_uvCav), 0.0, 1.0);
float s1278 = dot(s1132, float3(0.300000012, 0.550000012, 0.150000006));
(s1132 = lerp(s1132, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s1278), s1132, 1.03999996)) * 0.699999988), (s1276 * 0.75)));
(s1132 = lerp(s1132, ((lerp(vec3_ctor(s1278), s1132, 0.860000014) * 1.13) + 0.00600000005), (s1277 * 0.699999988)));
(sc9e *= (1.0 - (0.449999988 * s1276)));
bool s1451 = (s112e == 0);
if ((!s1451))
{
(s1451 = (s112e == 3));
}
if (s1451)
{
float2 s1452 = {0, 0};
if ((s112e == 0))
{
(s1452 = float2(57.0, 1222.0));
}
else
{
(s1452 = float2(52.0, -99.0));
}
float2 s1279 = s1452;
float s127a = min(min(abs((s1135.y - s1279.x)), abs(((s1135.y - s1279.x) - 5.0))), min(abs((s1135.y - s1279.y)), abs(((s1135.y - s1279.y) + 5.0))));
float s127b = max(fwidth(s1135.y), 0.00100000005);
float s127c = ((smoothstep((0.75 + (s127b * 0.5)), 0.349999994, s127a) * step(0.360000014, frac((s1135.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s127b, fwidth(s1135.x)))));
(s1132 = lerp(s1132, ((s1132 * 1.5) + 0.0199999996), (s127c * 0.800000012)));
(sca1 -= ((smoothstep(2.4000001, 0.400000006, s127a) * 0.000349999988) * s1134));
}
if ((_uvCav > 1.04999995))
{
(s1132 = lerp(s1132, ((lerp(vec3_ctor(s1278), s1132, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(sc9c = 0.699999988);
}
}
(s1203 = true);
}
}
}
}
}
}
}
bool s1454 = (s112e == 13);
if (s1454)
{
(s1454 = (_uvChi.x > 24.5));
}
bool s1453 = s1454;
if (s1453)
{
(s1453 = (_uvChi.x < 28.5));
}
bool s127d = s1453;
bool s1455 = (s112f != 5);
if (s1455)
{
bool s1457 = s1131;
if (s1457)
{
(s1457 = (s112e < 6));
}
bool s1456 = s1457;
if ((!s1456))
{
bool s1459 = s127d;
if (s1459)
{
(s1459 = (sc9d < 0.100000001));
}
bool s1458 = s1459;
if (s1458)
{
(s1458 = (s112f != 20));
}
(s1456 = s1458);
}
(s1455 = s1456);
}
if (s1455)
{
float s127e = (1.0 - smoothstep(20.0, 38.0, s1133));
if ((s127e > 0.00999999978))
{
int s145a = {0};
if (s127d)
{
(s145a = 3);
}
else
{
(s145a = s112e);
}
float s145b = {0};
if (s127d)
{
(s145b = 1.0);
}
else
{
float s145c = {0};
if ((s112f == 15))
{
(s145c = 1.79999995);
}
else
{
float s145d = {0};
if ((s112e == 2))
{
(s145d = 1.39999998);
}
else
{
(s145d = 1.0);
}
(s145c = s145d);
}
(s145b = s145c);
}
float s127f = f_viva_int(s145a, s145b);
(sca1 += (s127f * s127e));
float s145e = {0};
if (s127d)
{
(s145e = clamp((((-s127f) * s127e) * 170.0), 0.0, 1.0));
}
else
{
(s145e = (clamp(((-s127f) * 170.0), 0.0, 1.0) * s127e));
}
float s1280 = s145e;
(s1132 *= (1.0 - (0.300000012 * s1280)));
(sc9e *= (1.0 - (0.400000006 * s1280)));
}
}
bool s1460 = s1131;
if (s1460)
{
(s1460 = (s112e < 6));
}
bool s145f = s1460;
if (s145f)
{
(s145f = (s112e != 2));
}
if (s145f)
{
float s1281 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s1132 = lerp(s1132, ((s1132 * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s1281 * (0.349999994 + (0.400000006 * f_onde((s1135 * 0.0299999993)))))));
}
bool s1466 = (_uvChi.x > 14.5);
if (s1466)
{
(s1466 = (_uvChi.x < 29.5));
}
bool s1465 = s1466;
if ((!s1465))
{
bool s1467 = (_uvChi.x > 44.5);
if (s1467)
{
(s1467 = (_uvChi.x < 49.5));
}
(s1465 = s1467);
}
bool s1464 = s1465;
if (s1464)
{
(s1464 = (sc9d < 0.100000001));
}
bool s1463 = s1464;
if (s1463)
{
bool s1469 = (s112e < 6);
if ((!s1469))
{
(s1469 = (s112e == 13));
}
bool s1468 = s1469;
if ((!s1468))
{
(s1468 = (s112e == 7));
}
(s1463 = s1468);
}
bool s1462 = s1463;
if (s1462)
{
(s1462 = (s112f != 5));
}
bool s1461 = s1462;
if (s1461)
{
(s1461 = (s112f != 20));
}
if (s1461)
{
bool s1282 = ((s112e == 3) || s127d);
float s1283 = (1.0 - smoothstep(20.0, 38.0, s1133));
bool s146a = s1282;
if (s146a)
{
(s146a = (!s1139));
}
if (s146a)
{
float s1284 = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s1285 = vec2_ctor(((0.0879999995 + (0.0289999992 * s1284)) - abs(_uvRest.x)), _uvRest.z);
float s1286 = (0.238999993 + (0.0670000017 * clamp((((s1285.x / (length(s1285) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s1287 = max(fwidth(_uvRest.y), 0.00079999998);
(s1132 = lerp(s1132, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s1286 + s1287), (s1286 - s1287), _uvRest.y) * smoothstep((0.152999997 - s1287), (0.152999997 + s1287), _uvRest.y))));
}
bool s146b = (s1283 > 0.00999999978);
if (s146b)
{
bool s146c = s1282;
if ((!s146c))
{
bool s146e = (s112e < 2);
if (s146e)
{
(s146e = (s112f == 0));
}
bool s146d = s146e;
if (s146d)
{
(s146d = (!s1139));
}
(s146c = s146d);
}
(s146b = s146c);
}
if (s146b)
{
float s146f = {0};
if (s1282)
{
float s1470 = {0};
if (s1139)
{
(s1470 = 0.159999996);
}
else
{
float s1471 = {0};
if ((s112e == 13))
{
(s1471 = 0.75);
}
else
{
(s1471 = 1.0);
}
(s1470 = s1471);
}
(s146f = (f_cadeCalzone(_uvRest) * s1470));
}
else
{
(s146f = f_cadeGiacca(_uvRest));
}
float s1288 = (s146f * s1283);
float s1289 = clamp(((-s1288) * 200.0), 0.0, 1.0);
(sca1 += s1288);
(s1132 *= ((1.0 - (0.340000004 * s1289)) + (0.100000001 * clamp((s1288 * 300.0), 0.0, 1.0))));
(sc9e *= (1.0 - (0.349999994 * s1289)));
}
bool s1472 = s1139;
if (s1472)
{
(s1472 = (_uvCav < 1.01999998));
}
if (s1472)
{
float s128a = max(s1132.x, max(s1132.y, s1132.z));
float s128b = (1.0 - smoothstep(0.0399999991, 0.25999999, s128a));
(s1132 = ((s1132 * (1.0 + ((0.899999976 * s128b) * max(0.0, (-_uvCav))))) + ((s128b * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(sc9f = lerp(sc9f, max(sc9f, 0.550000012), s128b));
}
if (s1137)
{
f_elastico(s1132);
}
(s1132 = f_telaVera(s1132));
}
bool s1473 = (s112f >= 7);
if (s1473)
{
(s1473 = (s112f <= 9));
}
if (s1473)
{
(s1132 = lerp(s1132, vec3_ctor(dot(s1132, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s1475 = (_uvBianca > 0.00999999978);
if (s1475)
{
bool s1476 = (s112f >= 7);
if (s1476)
{
(s1476 = (s112f <= 9));
}
(s1475 = (!s1476));
}
bool s1474 = s1475;
if (s1474)
{
bool s1477 = (_uvCopre.x > 0.5);
if (s1477)
{
bool s1478 = (s112f == 20);
if ((!s1478))
{
(s1478 = (s112f == 6));
}
(s1477 = s1478);
}
(s1474 = (!s1477));
}
if (s1474)
{
float3 s128c = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s128d = dot(normalize(_uvNormal), s128c);
float s128e = smoothstep(0.119999997, 0.879999995, s128d);
float s128f = (1.0 - smoothstep(10.0, 34.0, s1133));
float3 s1479 = {0, 0, 0};
bool s147a = (_uvChi.x > 44.5);
if (s147a)
{
(s147a = (_uvChi.x < 49.5));
}
if (s147a)
{
(s1479 = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s1479 = _uvRest);
}
float3 s1290 = s1479;
float s1291 = f_grumi(((s1290 * 30.0) + (_uvChi.y * 7.0)));
float s1292 = f_grumi(((s1290 * 85.0) + 3.0));
float s147b = {0};
if ((s128f > 0.00999999978))
{
(s147b = f_grumi((s1290 * 420.0)));
}
else
{
(s147b = 0.5);
}
float s1293 = s147b;
float s1294 = ((((_uvBianca * 1.54999995) * s128e) - 0.159999996) - (0.800000012 * ((s1291 * 0.579999983) + (s1292 * 0.419999987))));
float s1295 = smoothstep(-0.0120000001, 0.0850000009, s1294);
float s147c = {0};
if ((s128f < 0.00999999978))
{
(s147c = 0.0);
}
else
{
(s147c = ((max(f_fiocco(((s1290 * 95.0) + (s1292 * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s128d))), (0.800000012 * f_fiocco(((s1290 * 170.0) + s1291), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s128d))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s128f));
}
float s1296 = s147c;
(s1295 = max(s1295, (s1296 * 0.899999976)));
if ((s112f == 20))
{
(s1295 *= 0.75);
}
(s1132 = lerp(s1132, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s1293))), (s1295 * 0.970000029)));
(sca1 = lerp(sca1, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s1294)) + ((0.00109999999 * s1292) * step(0.0, s1294))) + (s1296 * 0.000899999985)) + (s1293 * 0.000250000012)) * s128f), s1295));
(sca0 = lerp(sca0, float3(0.5, 0.5, 1.0), s1295));
(sc9c = lerp(sc9c, 0.860000014, s1295));
(sc9e = lerp(sc9e, 1.0, s1295));
(sc9f *= (1.0 - s1295));
(sc9d *= (1.0 - s1295));
}
(s1132 *= lerp(1.0, sc9e, 0.349999994));
(s112a.xyz = s1132);
(s112a.w = s1031);
float s1297 = clamp(sc9c, 0.0500000007, 1.0);
float s1298 = sc9d;
float s147d = {0};
if (gl_FrontFacing)
{
(s147d = 1.0);
}
else
{
(s147d = -1.0);
}
float s1299 = s147d;
float3 s129a = normalize(_uvNormal);
(s129a *= s1299);
float3 s129b = s129a;
{
float2 s129c = ((sca0.xy * 2.0) - 1.0);
float3x3 s129d = f_getTangentFrame((-_uvViewPosition), s129a, _uvUvp);
(s129a = normalize(mul(transpose(s129d), vec3_ctor((s129c * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s1133))), sqrt(max(0.0500000007, (1.0 - dot(s129c, s129c))))))));
if ((s112f == 20))
{
if ((!gl_FrontFacing))
{
(s129a = (-s129a));
}
(s129a = normalize((s129a + (((s129d[0] * s102e.x) * 0.899999976) * s102e.z))));
float3 s129e = s129d[1];
float s129f = (s102e.y * 0.180000007);
(s102e = normalize(((s129e + (s129a * s129f)) + 9.99999975e-06)));
}
if ((sca1 != 0.0))
{
float3 s12a0 = ddx((-_uvViewPosition));
float3 s12a1 = ddy((-_uvViewPosition));
float3 s12a2 = cross(s12a1, s129a);
float3 s12a3 = cross(s129a, s12a0);
float s12a4 = dot(s12a0, s12a2);
float3 s12a5 = (sign(s12a4) * ((ddx(sca1) * s12a2) + (ddy(sca1) * s12a3)));
(s129a = normalize(((abs(s12a4) * s129a) + (clamp(s12a5, (-abs(s12a4)), abs(s12a4)) * 1.0))));
}
}
(s112c += ((((s112a.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s129a, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
_sPhysicalMaterial_0 s12a6 = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s12a6._udiffuseColor = s112a.xyz);
(s12a6._udiffuseContribution = (s112a.xyz * (1.0 - s1298)));
(s12a6._umetalness = s1298);
float3 s12a7 = max(abs(ddx(s129b)), abs(ddy(s129b)));
float s12a8 = max(max(s12a7.x, s12a7.y), s12a7.z);
(s12a6._uroughness = max(s1297, 0.0450000018));
(s12a6._uroughness += s12a8);
(s12a6._uroughness = min(s12a6._uroughness, 1.0));
(s12a6._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s12a6._uspecularColorBlended = lerp(s12a6._uspecularColor, s112a.xyz, s1298));
(s12a6._uspecularF90 = 1.0);
float3 s12a9 = (-_uvViewPosition);
float3 s12aa = s129a;
float3 s147e = {0, 0, 0};
if (_uisOrthographic)
{
(s147e = float3(0.0, 0.0, 1.0));
}
else
{
(s147e = normalize(_uvViewPosition));
}
float3 s12ab = s147e;
float3 s12ac = {0.0, 0.0, 0.0};
float s12ad = clamp(dot(s12aa, s12ab), 0.0, 1.0);
(s12a6._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s12a6._uroughness, s12ad), 0.0).xy);
float s12ae = (s12a6._udfg.x + s12a6._udfg.y);
(s12a6._umultiScatteringCompensation = (1.0 + (s12a6._uspecularColorBlended * ((1.0 / s12ae) - 1.0))));
_sIncidentLight_0 s12af = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s12b0 = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s12b1 = {0, 0, 0, 0, 0, 0};
(s12b0 = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s12b0, s12af);
(s12b1 = _udirectionalLightShadows[0]);
float s147f = {0};
if ((s12af._uvisible && _ureceiveShadow))
{
(s147f = f_getShadow_float4(_udirectionalShadowMap[0], s12b1._ushadowMapSize, s12b1._ushadowIntensity, s12b1._ushadowBias, s12b1._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
else
{
(s147f = 1.0);
}
(s12af._ucolor *= s147f);
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s12af, s12a9, s12aa, s12ab, s12ac, s12a6, s112b);
float3 s12b2 = f_getAmbientLightIrradiance(_uambientLightColor);
(s12b2 += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s12aa));
float3 s12b3 = s12aa;
float3 s12b4 = f_getIndirectLightRadiance(reflect((-s12ab), s12b3), s12b3, s12a6._uroughness);
float3 s12b5 = {0.0, 0.0, 0.0};
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s12b2, s12a9, s12aa, s12ab, s12ac, s12a6, s112b);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s12b4, s12b5, s12a9, s12aa, s12ab, s12ac, s12a6, s112b);
f_luceStoffa__sReflectedLight_0(s112b, s129a, _uvViewPosition, sc9b, s1297, sc9f);
(s112b._uindirectDiffuse *= sc9e);
(s112b._uindirectSpecular *= (sc9e * sc9e));
bool s1482 = (s112f == 8);
if (s1482)
{
(s1482 = (_uvUvp.x > 0.200000003));
}
bool s1481 = s1482;
if (s1481)
{
(s1481 = (_uvUvp.y > 0.870000005));
}
bool s1480 = s1481;
if (s1480)
{
(s1480 = (s1133 < 5.0));
}
if (s1480)
{
float3 s12b6 = normalize(_uvViewPosition);
float s12b7 = dot(s129a, normalize((s12b6 + float3(-0.360000014, 0.340000004, 0.819999993))));
float s12b8 = dot(s129a, normalize((s12b6 + float3(0.180000007, -0.349999994, 0.910000026))));
float s12b9 = ((1.0 - smoothstep(1.79999995, 5.0, s1133)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s12ba = clamp((dot((s112b._uindirectDiffuse + s112b._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s112a.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s112b._uindirectSpecular += ((s12b9 * s12ba) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s12b7)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s12b8)))));
}
bool s1483 = (s112f == 20);
if (s1483)
{
(s1483 = (s1030 > 0.0));
}
if (s1483)
{
float3 s12bb = normalize(_uvViewPosition);
float3 s12bc = normalize((_udirectionalLights[0]._udirection + s12bb));
float s12bd = clamp((dot(s112b._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s112a.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s12be = dot(s102e, s12bc);
float s12bf = dot(normalize((s102e - (s129a * 0.159999996))), s12bc);
(s112b._udirectSpecular *= 0.349999994);
(s112b._udirectSpecular += (((_udirectionalLights[0]._ucolor * s1030) * s12bd) * ((0.0399999991 * pow(max(0.0, (1.0 - (s12be * s12be))), 46.0)) + (((s112a.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s12bf * s12bf))), 12.0)))));
float3 s12c0 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12c1 = dot(s102e, normalize((s12c0 + s12bb)));
float s149e = max(0.0, (1.0 - (s12c1 * s12c1)));
(s112b._uindirectSpecular += (((((s1030 * sc9e) * s112b._uindirectDiffuse) / (s112a.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s149e * s149e) * s149e) * s149e) * s149e) * s149e) * s149e) * s149e) * s149e)));
}
{
float3 s12c2 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12c3 = max(0.0, dot(_udirectionalLights[0]._udirection, s12c2));
float s12c4 = (0.5 - (0.5 * dot(s129a, s12c2)));
bool s1484 = (s112f >= 7);
if (s1484)
{
(s1484 = (s112f <= 9));
}
bool s12c5 = s1484;
float s1485 = {0};
if (s12c5)
{
(s1485 = 0.949999988);
}
else
{
(s1485 = 0.25999999);
}
(s112b._uindirectDiffuse += (((((((s112a.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s12c3) * s12c4) * s1485) * lerp(1.0, sc9e, 0.600000024)));
if ((sca2 > 0.00999999978))
{
(s112b._udirectDiffuse *= (1.0 - (0.400000006 * sca2)));
(s112b._uindirectDiffuse = (lerp(s112b._uindirectDiffuse, (vec3_ctor(dot(s112b._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * sca2)) + (((((s112a.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * sca2) * max(0.0, s12c3))));
}
if (s12c5)
{
float s12c6 = dot(s129a, _udirectionalLights[0]._udirection);
float s1486 = {0};
if ((s112f == 7))
{
(s1486 = 1.0);
}
else
{
float s1487 = {0};
if ((s112f == 8))
{
(s1487 = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s1487 = f_versoPolso());
}
(s1486 = s1487);
}
(s112b._udirectDiffuse += ((((((s112a.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s1486)) * smoothstep(-0.319999993, 0.0199999996, s12c6)) * smoothstep(0.550000012, 0.0799999982, s12c6)) * sc9e));
}
}
{
float s149f = (1.0 - clamp(dot(s129a, normalize(_uvViewPosition)), 0.0, 1.0));
float s12c7 = ((s149f * s149f) * s149f);
(s112b._uindirectDiffuse *= (1.0 + ((((1.0 - sc9b) * sc9f) * s12c7) * 1.60000002)));
bool s1488 = (s112f >= 7);
if (s1488)
{
(s1488 = (s112f <= 9));
}
if (s1488)
{
float s1489 = {0};
if ((s112f == 7))
{
(s1489 = 0.800000012);
}
else
{
float s148a = {0};
if ((s112f == 9))
{
(s148a = lerp(2.0, 0.800000012, f_versoPolso()));
}
else
{
(s148a = 2.0);
}
(s1489 = s148a);
}
(s112b._udirectDiffuse += (((s112a.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s12c7) * s1489));
}
}
float3 s12c8 = (s112b._udirectDiffuse + s112b._uindirectDiffuse);
float3 s12c9 = (s112b._udirectSpecular + s112b._uindirectSpecular);
float3 s12ca = ((s12c8 + s12c9) + s112c);
(out_pc_fragColor = vec4_ctor(s12ca, s112a.w));
(out_pc_fragColor.xyz = f_toneMapping(out_pc_fragColor.xyz));
(out_pc_fragColor = f_linearToOutputTexel_float4(out_pc_fragColor));
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
