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
float3x3 mat3_ctor(float4x4 x0)
{
    return float3x3(x0[0][0], x0[0][1], x0[0][2], x0[1][0], x0[1][1], x0[1][2], x0[2][0], x0[2][1], x0[2][2]);
}
float4 vec4_ctor(float3 x0, float x1)
{
    return float4(x0, x1);
}
int int_ctor(float x0)
{
    return int(x0);
}
int2 ivec2_ctor_int_int(int x0, int x1)
{
    return int2(x0, x1);
}
int4 ivec4_ctor_float4(float4 x0)
{
    return int4(x0);
}
// Uniforms

uniform float4x4 _uviewMatrix : register(c0);
uniform float3 _ucameraPosition : register(c4);
uniform bool _uisOrthographic : register(c5);
uniform float _utoneMappingExposure : register(c6);
uniform float4 _uuPresa : register(c7);
uniform float2 _uuSchermo : register(c8);
uniform float _uuScarto : register(c9);
uniform float _uuLineare : register(c10);
uniform float3 _udiffuse : register(c11);
uniform float3 _uemissive : register(c12);
uniform float _uopacity : register(c13);
uniform float _uuPassoStampa : register(c14);
uniform float _uenvMapIntensity : register(c15);
uniform float3x3 _uenvMapRotation : register(c16);
uniform float3 _ufogColor : register(c19);
uniform float _uuInsieme : register(c20);
uniform float3 _uuRay : register(c21);
uniform float3 _uuRimbalzo : register(c22);
uniform float3 _uuCubo[6] : register(c23);
uniform float4 _uuAria : register(c29);
uniform float4 _uuPiani : register(c30);
uniform float4 _uuMontiDove : register(c31);
uniform float4 _uuSuoloDove : register(c32);
uniform float4 _uuGiorno : register(c33);
uniform float4 _uuCase[4] : register(c34);
uniform float4 _uuLumi[8] : register(c38);
uniform float4 _uuLumiC[8] : register(c46);
uniform float3 _uuMateria : register(c54);
uniform float4 _uuFresca : register(c55);
uniform float4 _uuSpoglie[6] : register(c56);
uniform float4 _uuOrmeDove : register(c62);
uniform float3 _uuSoleV : register(c63);
uniform float2 _uuSoleA : register(c64);
uniform float _uuFine : register(c65);
uniform float4 _uuNubiDove : register(c66);
uniform float4 _uuNubiQ : register(c67);
uniform float _ufogDensity : register(c68);
uniform bool _ureceiveShadow : register(c69);
uniform float3 _uambientLightColor : register(c70);
uniform _sDirectionalLight_0 _udirectionalLights[2] : register(c71);
uniform _sHemisphereLight_0 _uhemisphereLights[1] : register(c75);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[2] : register(c78);
uniform float _useraLume : register(c82);
static const uint _uossaT = 0;
static const uint _utinteT = 1;
static const uint _uscritte = 2;
static const uint _uuMonti = 3;
static const uint _uuSuolo = 4;
static const uint _uuPolvere = 5;
static const uint _uuOrme = 6;
static const uint _uuCieloT = 7;
static const uint _uuNubi = 8;
static const uint _udfgLUT = 9;
uniform Texture2D<float4> textures2D[10] : register(t0);
uniform SamplerState samplers2D[10] : register(s0);
static const uint _uenvMap = 10;
static const uint textureIndexOffsetCube = 10;
static const uint samplerIndexOffsetCube = 10;
uniform TextureCube<float4> texturesCube[1] : register(t10);
uniform SamplerState samplersCube[1] : register(s10);
static const uint _urilievo = 11;
static const uint _umasch = 12;
static const uint _upelli = 13;
static const uint textureIndexOffset2DArray = 11;
static const uint samplerIndexOffset2DArray = 11;
uniform Texture2DArray<float4> textures2DArray[3] : register(t11);
uniform SamplerState samplers2DArray[3] : register(s11);
static const uint _udirectionalShadowMap[2] = {14, 15};
static const uint textureIndexOffset2D_comparison = 14;
static const uint samplerIndexOffset2D_comparison = 14;
uniform Texture2D textures2D_comparison[2] : register(t14);
uniform SamplerComparisonState samplers2D_comparison[2] : register(s14);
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
static nointerpolation float4 _uvCopre = {0, 0, 0, 0};
static nointerpolation float _uvPortato = {0};
static nointerpolation float _uvBianca = {0};
static  float _uvFogDepth = {0};
static  float3 _uvFoschiaDir = {0, 0, 0};
static  float3 _uvNormal = {0, 0, 0};
static  float4 _uvDirectionalShadowCoord[2] = {0, 0, 0, 0, 0, 0, 0, 0};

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
    SamplerMetadata samplerMetadata[16] : packoffset(c4);
};

float4 gl_texture2D(uint samplerIndex, float2 t, float bias)
{
    return textures2D[samplerIndex].SampleBias(samplers2D[samplerIndex], float2(t.x, t.y), bias);
}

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

float4 gl_textureCubeLod(uint samplerIndex, float3 t, float lod)
{
    const uint textureIndex = samplerIndex - textureIndexOffsetCube;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffsetCube;
    return texturesCube[textureIndex].SampleLevel(samplersCube[samplerArrayIndex], float3(t.x, t.y, t.z), lod);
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

float gl_texture2D_comparisonLod(uint samplerIndex, float3 t, float lod)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2D_comparison;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2D_comparison;
    return textures2D_comparison[textureIndex].SampleCmp(samplers2D_comparison[samplerArrayIndex], float2(t.x, t.y), t.z);
}

#define GL_USES_FRAG_COORD
#define GL_USES_FRONT_FACING
float atan_emu(float y, float x)
{
    if(x == 0 && y == 0) x = 1;
    return atan2(y, x);
}


;
;
;
;
;
;
static float sc93 = {0};
static float sc94 = {0};
static float sc95 = {0};
static float sc96 = {0};
static float sc97 = {0};
static float3 sc98 = {0, 0, 0};
static float sc99 = {0};
static float3 se83 = {0, 0, 0};
static float se84 = {0.0};
static float se85 = {0};
static float se86 = {1.0};
static float seb3 = {1.0};
static float seb4 = {1.0};
static float seee = {0.0};
float3 f_NeutralToneMapping(in float3 sbd9)
{
(sbd9 *= _utoneMappingExposure);
float sbdc = min(sbd9.x, min(sbd9.y, sbd9.z));
float s11ca = {0};
if ((sbdc < 0.0799999982))
{
(s11ca = (sbdc - ((6.25 * sbdc) * sbdc)));
}
else
{
(s11ca = 0.0399999991);
}
float sbdd = s11ca;
(sbd9 -= sbdd);
float sbde = max(sbd9.x, max(sbd9.y, sbd9.z));
if ((sbde < 0.75999999))
{
return sbd9;
}
float sbdf = {0.24000001};
float sbe0 = (1.0 - ((sbdf * sbdf) / ((sbde + sbdf) - 0.75999999)));
(sbd9 *= (sbe0 / sbde));
float sbe1 = (1.0 - (1.0 / ((0.150000006 * (sbde - sbe0)) + 1.0)));
return lerp(sbd9, vec3_ctor(sbe0), sbe1);
}
float4 f_texture2D(const uint sbe6, in float2 sbe7)
{
return gl_texture2D(sbe6, sbe7, _uuScarto);
}
float3 f_curva_(in float3 sbed)
{
float3 sbf5 = (1.0 - smoothstep(0.0, 0.200000003, sbed));
float3 sbf6 = step(0.536000013, sbed);
float3 sbf7 = ((1.0 - sbf5) - sbf6);
return ((((0.200000003 * pow((max(sbed, 0.0) / 0.200000003), float3(1.15999997, 1.15999997, 1.15999997))) * sbf5) + (sbed * sbf7)) + ((1.0 - (0.463999987 * exp((-2.15517259 * (sbed - 0.536000013))))) * sbf6));
}
float3 f_CustomToneMapping(in float3 sbf9)
{
if ((_uuPresa.x < 0.5))
{
float3 sbfa = f_NeutralToneMapping(sbf9);
float sbfb = dot(sbfa, float3(0.212599993, 0.715200007, 0.0722000003));
(sbfa = max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(sbfb), sbfa, 1.09000003)));
(sbfa = lerp(sbfa, ((sbfa * sbfa) * (3.0 - (2.0 * sbfa))), 0.270000011));
return (sbfa * lerp(float3(0.954999983, 0.99000001, 1.05499995), float3(1.07200003, 1.00800002, 0.917999983), smoothstep(0.140000001, 0.720000029, sbfb)));
}
float3 sbfc = (sbf9 * _utoneMappingExposure);
float2 sbfd = ((gl_FragCoord.xy / _uuSchermo) - 0.5);
(sbfc *= (1.0 - ((_uuPresa.y * smoothstep(0.100000001, 0.600000024, (dot(sbfd, sbfd) * 1.14999998))) * 0.620000005)));
float sbfe = dot(sbfc, float3(0.212599993, 0.715200007, 0.0722000003));
float sbff = f_curva_(vec3_ctor(sbfe)).x;
float3 sc00 = lerp(f_curva_(sbfc), min(float3(1.0, 1.0, 1.0), (sbfc * (sbff / max(sbfe, 9.99999975e-05)))), 0.349999994);
float sc01 = dot(sc00, float3(0.212599993, 0.715200007, 0.0722000003));
(sc00 = max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(sc01), sc00, _uuPresa.w)));
(sc00 *= lerp(float3(0.985000014, 0.996999979, 1.01999998), float3(1.01199996, 1.00199997, 0.981999993), smoothstep(0.119999997, 0.699999988, sc01)));
float sc02 = (frac((52.9829178 * frac(dot((gl_FragCoord.xy + (floor((frac((_uuPresa.z * 64.0)) * 64.0)) * 5.58799982)), float2(0.0671105608, 0.00583714992))))) - 0.5);
return max(float3(0.0, 0.0, 0.0), (sc00 + (((sc02 * floor(_uuPresa.z)) * 0.00109999999) * (1.20000005 - sc01))));
}
float3 f_toneMapping(in float3 sc04)
{
return f_CustomToneMapping(sc04);
}
float4 f_sRGBTransferOETF_float4(in float4 sc0b)
{
return vec4_ctor(lerp(((pow(sc0b.xyz, float3(0.416660011, 0.416660011, 0.416660011)) * 1.05499995) - float3(0.0549999997, 0.0549999997, 0.0549999997)), (sc0b.xyz * 12.9200001), vec3_ctor((sc0b.xyz <= float3(0.00313080009, 0.00313080009, 0.00313080009)))), sc0b.w);
}
float4 f_linearToOutputTexel_float4(in float4 sc0d)
{
return f_sRGBTransferOETF_float4(vec4_ctor(mul(transpose(float3x3(1.0, 0.0, -0.0, -0.0, 1.0, -0.0, -0.0, 0.0, 1.0)), sc0d.xyz), sc0d.w));
}
float f_pow2(const float sc18)
{
return (sc18 * sc18);
}
float f_pow4(const float sc1e)
{
float sc1f = (sc1e * sc1e);
return (sc1f * sc1f);
}
float3 f_transformNormalByInverseViewMatrix(in float3 sc33, in float4x4 sc34)
{
return normalize(mul(vec4_ctor(sc33, 0.0), transpose(sc34)).xyz);
}
float3 f_transformDirectionByInverseViewMatrix(in float3 sc36, in float4x4 sc37)
{
return normalize(mul(vec4_ctor(sc36, 0.0), transpose(sc37)).xyz);
}
float3 f_BRDF_Lambert(const float3 sc3f)
{
return (0.318309873 * sc3f);
}
float3 f_F_Schlick(const float3 sc41, const float sc42, const float sc43)
{
float sc44 = exp2((((-5.55472994 * sc43) - 6.98316002) * sc43));
return ((sc41 * (1.0 - sc44)) + (sc42 * sc44));
}
float f_cresta(in float sc4b)
{
float sc4c = (0.5 - (0.5 * cos((6.28318024 * (sc4b + (0.0549999997 * sin((6.28318024 * sc4b))))))));
return (((sc4c * sc4c) * (1.45000005 - (0.449999988 * sc4c))) - 0.360000014);
}
float f_storto(in float3 sc4e)
{
return ((0.5 * sin((((sc4e.x * 31.0) + (sc4e.y * 19.0)) + 1.0))) + (0.5 * sin((((sc4e.y * 43.0) - (sc4e.z * 37.0)) + (sc4e.x * 11.0)))));
}
float f_pSnodo(in float3 sc50, in float3 sc51, in float3 sc52, in float3 sc53, in float sc54, in float sc55, in float sc56)
{
float3 sc57 = (sc50 - sc51);
float sc58 = dot(sc57, sc52);
bool s11cb = (sc54 < 0.0599999987);
if ((!s11cb))
{
(s11cb = (abs(sc58) > (sc55 * 3.20000005)));
}
if (s11cb)
{
return 0.0;
}
float sc59 = dot(normalize(((sc57 - (sc52 * sc58)) + 9.99999975e-06)), sc53);
float sc5a = smoothstep(0.100000001, 1.5, sc54);
float sc5b = ((1.0 - sc59) * sc55);
float sc5c = (length(vec2_ctor(sc58, sc5b)) / sc55);
float sc5d = f_storto(sc50);
if ((sc55 > 0.0700000003))
{
float sc5e = (((sc58 + (sc5b * 0.270000011)) / (sc55 * sc56)) + (0.0649999976 * sc5d));
float sc5f = (((0.129999995 * (1.0 - smoothstep(0.0, 0.479999989, abs((sc5e + 0.519999981))))) + (0.100000001 * (1.0 - smoothstep(0.0, 0.419999987, abs((sc5e - 0.389999986)))))) - (0.0500000007 * (1.0 - smoothstep(0.0, 0.319999993, abs(sc5e)))));
return (((sc5a * sc55) * smoothstep(-0.180000007, 0.850000024, sc59)) * sc5f);
}
float sc60 = (atan_emu(sc58, (sc5b + (sc55 * 0.620000005))) / 3.14159012);
float sc61 = f_cresta((((((sc60 * 5.4000001) / sc56) + 0.300000012) + (0.340000004 * sc5d)) + (0.119999997 * sc5c)));
float sc62 = ((smoothstep(-0.949999988, 0.449999988, sc59) * exp((((-sc5c) * sc5c) * 0.300000012))) * (0.720000029 + (0.550000012 * sc5d)));
return (((sc5a * smoothstep(3.20000005, 2.29999995, (abs(sc58) / sc55))) * sc55) * (((0.300000012 * sc62) * sc61) + ((0.0350000001 * smoothstep(0.200000003, 1.0, sc59)) * exp((((-sc5c) * sc5c) * 1.39999998)))));
}
float f_pSpalla_float4(in float3 sc64, in float4 sc65, in float sc66)
{
float sc67 = smoothstep(-0.449999988, 0.75, sc65.w);
if ((sc67 < 0.0199999996))
{
return 0.0;
}
float s11cc = {0};
if ((sc64.x < 0.0))
{
(s11cc = -1.0);
}
else
{
(s11cc = 1.0);
}
float sc68 = s11cc;
float3 sc69 = (sc64 - sc65.xyz);
(sc69.x *= sc68);
float sc6a = f_storto(sc64);
float sc6b = exp(((-dot((sc69 - float3(-0.0450000018, 0.0599999987, 0.0)), (sc69 - float3(-0.0450000018, 0.0599999987, 0.0)))) / 0.00600000005));
float sc6c = ((0.0149999997 * sc6b) * f_cresta((((sc69.x + (0.219999999 * abs(sc69.z))) + (0.0120000001 * sc6a)) / (0.0460000001 * sc66))));
float2 sc6d = vec2_ctor(((-sc69.x) - 0.0149999997), ((-sc69.y) - 0.0350000001));
float sc6e = length(sc6d);
float sc6f = atan_emu(sc6d.y, sc6d.x);
float sc70 = (0.100000001 + (0.0700000003 * sc6a));
(sc6c += (((((0.0120000001 * smoothstep(0.0350000001, 0.100000001, sc6e)) * exp((((-sc6e) * sc6e) / ((sc70 * sc70) + 0.0120000001)))) * smoothstep(-0.899999976, -0.100000001, sc6f)) * smoothstep(1.89999998, 1.20000005, sc6f)) * f_cresta((((((sc6f * 1.54999995) / sc66) + (sc6e * 2.20000005)) + (0.449999988 * sc6a)) + 0.200000003))));
return (sc67 * sc6c);
}
float f_pVita_float4(in float3 sc72, in float4 sc73, in float sc74)
{
float sc75 = atan_emu(sc72.x, (sc72.z + 0.00999999978));
float sc76 = (sc72.y - sc73.w);
float sc77 = f_storto((sc72 * float3(0.600000024, 0.800000012, 0.600000024)));
float sc78 = exp((((-sc76) * sc76) / 0.0170000009));
if ((sc78 < 0.0299999993))
{
return 0.0;
}
float sc79 = (sc73.x * cos(sc75));
float sc7a = ((-sc73.y) * sin(sc75));
float sc7b = smoothstep(0.100000001, 0.850000024, (sc79 + sc7a));
float sc7c = ((sc76 + (0.0219999999 * cos((sc75 * 2.0)))) + (0.0120000001 * sc77));
return (sc78 * (((0.023 * sc7b) * f_cresta(((sc7c / (0.0469999984 * sc74)) + 0.400000006))) + ((0.00749999983 * smoothstep(0.119999997, 0.699999988, abs(sc73.z))) * f_cresta((((sc76 + ((sign(sc73.z) * sc75) * 0.100000001)) / (0.0520000011 * sc74)) + (0.300000012 * sc77))))));
}
float f_pAnca_float4(in float3 sc7e, in float4 sc7f, in float sc80)
{
float sc81 = smoothstep(0.25, 1.5, sc7f.w);
float2 sc82 = vec2_ctor((abs(sc7e.x) - abs(sc7f.x)), (sc7e.y - sc7f.y));
float sc83 = ((sc82.y + 0.0920000002) - (0.479999989 * sc82.x));
float sc84 = ((0.00899999961 * (1.0 - smoothstep(0.0, (0.0540000014 * sc80), abs(sc83)))) - (0.00300000003 * (1.0 - smoothstep(0.0, (0.0329999998 * sc80), abs((sc83 + 0.0540000014))))));
return (((sc81 * sc84) * smoothstep(-0.0299999993, 0.0500000007, sc7e.z)) * (1.0 - smoothstep(0.0399999991, 0.119999997, abs(sc82.x))));
}
float3 f_tessutoCucito(in float2 sc9b, in float3 sc9c, in float3 sc9d, in float3 sc9e, inout float sc9f, inout float sca0)
{
float sca1 = (sc9b.x * 8.0);
float sca2 = floor(sca1);
float sca3 = clamp(((frac(sca1) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float sca4 = (sc9b.y * 2000.0);
bool sca5 = (sca2 == 4.0);
bool sca6 = (sca2 == 5.0);
bool sca7 = (sca2 == 6.0);
bool sca8 = (sca4 > 180.0);
bool s11cd = sca7;
if ((!s11cd))
{
bool s11ce = sca5;
if (s11ce)
{
(s11ce = (!sca8));
}
(s11cd = s11ce);
}
bool sca9 = s11cd;
float s11cf = {0};
if (sca8)
{
(s11cf = 200.0);
}
else
{
(s11cf = 0.0);
}
(sca4 -= s11cf);
float s11d0 = {0};
if (sca7)
{
(s11d0 = 120.0);
}
else
{
float s11d1 = {0};
if (sca6)
{
(s11d1 = 154.0);
}
else
{
float s11d2 = {0};
if (sca5)
{
float s11d3 = {0};
if (sca8)
{
(s11d3 = 87.0);
}
else
{
(s11d3 = 40.0);
}
(s11d2 = s11d3);
}
else
{
float s11d4 = {0};
if (sca8)
{
(s11d4 = 44.0);
}
else
{
(s11d4 = 130.0);
}
(s11d2 = s11d4);
}
(s11d1 = s11d2);
}
(s11d0 = s11d1);
}
float scaa = s11d0;
float s11d5 = {0};
if (sca7)
{
(s11d5 = 540.0);
}
else
{
float s11d6 = {0};
if (sca6)
{
(s11d6 = 180.0);
}
else
{
float s11d7 = {0};
if (sca5)
{
float s11d8 = {0};
if (sca8)
{
(s11d8 = 28.0);
}
else
{
(s11d8 = 355.0);
}
(s11d7 = s11d8);
}
else
{
float s11d9 = {0};
if ((sca2 == 3.0))
{
(s11d9 = 19.0);
}
else
{
(s11d9 = 116.0);
}
(s11d7 = s11d9);
}
(s11d6 = s11d7);
}
(s11d5 = s11d6);
}
float scab = s11d5;
float scac = (sca3 * scab);
float s11da = {0};
if (sca9)
{
(s11da = 999.0);
}
else
{
(s11da = min(scac, (scab - scac)));
}
float scad = s11da;
float scae = min(sca4, (scaa - sca4));
float scaf = min(scad, scae);
float s11db = {0};
if ((scad < scae))
{
(s11db = sca4);
}
else
{
(s11db = scac);
}
float scb0 = s11db;
float scb1 = max(0.0799999982, (fwidth(scaf) * exp2(_uuScarto)));
float scb2 = max(0.0799999982, (fwidth(scb0) * exp2(_uuScarto)));
float scb3 = (1.0 - smoothstep(0.850000024, 2.0999999, max(scb2, scb1)));
float3 s11dc = {0, 0, 0};
if (sca5)
{
(s11dc = sc9d);
}
else
{
(s11dc = sc9c);
}
float3 scb4 = s11dc;
if (sca7)
{
(scb4 = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), sc9c, 0.119999997));
}
if (sca6)
{
(scb4 = ((sc9c * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s11dd = {0};
if ((sca2 == 3.0))
{
(s11dd = 2.5999999);
}
else
{
(s11dd = 4.0);
}
float scb5 = abs((scaf - s11dd));
if (sca6)
{
(scb5 = min(scb5, abs((scaf - 8.0))));
float scb6 = min(abs((sca4 - 46.0)), abs((sca4 - 108.0)));
bool s11de = (scb6 < scb5);
if (s11de)
{
(s11de = (scad > 8.0));
}
if (s11de)
{
(scb5 = scb6);
(scb0 = scac);
}
}
float scb7 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scb1 * 0.5)), scb5)) * (1.0 - smoothstep(1.45000005, 4.0, scb1)));
float scb8 = (((1.0 - smoothstep(0.140000001, (0.460000008 + (scb1 * 0.349999994)), scb5)) * (1.0 - smoothstep(0.219999999, 0.379999995, abs((frac((scb0 / 3.5999999)) - 0.5))))) * scb3);
float scb9 = (1.0 - smoothstep(0.0, 2.79999995, scaf));
(scb4 *= ((1.0 - (0.209999993 * scb7)) - (0.170000002 * scb9)));
float scba = (1.0 - smoothstep(0.200000003, 1.60000002, abs((scaf - 1.60000002))));
float s11df = {0};
if (sca5)
{
(s11df = 0.75999999);
}
else
{
(s11df = 0.239999995);
}
(scb4 = lerp(scb4, lerp(scb4, sc9e, 0.189999998), (scba * s11df)));
float3 scbb = min(float3(0.779999971, 0.779999971, 0.779999971), ((scb4 * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(scb4 = lerp(scb4, scbb, scb8));
(sc9f += (((0.000260000001 * scba) - (0.000180000003 * scb7)) + (0.00033000001 * scb8)));
float s11e0 = {0};
if (sca5)
{
(s11e0 = 0.270000011);
}
else
{
(s11e0 = 0.449999988);
}
float s11e1 = {0};
if (sca5)
{
(s11e1 = 0.0);
}
else
{
(s11e1 = 17.0);
}
float scbc = ((sca4 * s11e0) + (sca3 * s11e1));
float scbd = (1.0 - smoothstep(0.140000001, 0.460000008, (fwidth(scbc) * exp2(_uuScarto))));
float scbe = (sin((scbc * 6.28318548)) * scbd);
float s11e2 = {0};
if ((sca7 || sca5))
{
(s11e2 = 0.129999995);
}
else
{
(s11e2 = 0.0549999997);
}
(scb4 *= (1.0 + (scbe * s11e2)));
float s11e3 = {0};
if (sca5)
{
(s11e3 = 0.00026999999);
}
else
{
(s11e3 = 9.00000014e-05);
}
(sc9f += (scbe * s11e3));
float s11e4 = {0};
if (sca5)
{
(s11e4 = 0.910000026);
}
else
{
float s11e5 = {0};
if (sca7)
{
(s11e5 = 0.670000017);
}
else
{
float s11e6 = {0};
if (sca6)
{
(s11e6 = 0.850000024);
}
else
{
(s11e6 = 0.810000002);
}
(s11e5 = s11e6);
}
(s11e4 = s11e5);
}
(sca0 = ((s11e4 - (0.109999999 * scb8)) + (0.0350000001 * scbe)));
return scb4;
}
float3 f_telaVera(in float3 scc0)
{
(scc0 = max(scc0, float3(0.0, 0.0, 0.0)));
float scc1 = dot(scc0, float3(0.212599993, 0.715200007, 0.0722000003));
float scc2 = max(scc0.x, max(scc0.y, scc0.z));
(scc0 = lerp(vec3_ctor(scc1), scc0, (0.930000007 - (0.0700000003 * smoothstep(0.25, 0.899999976, scc2)))));
float s11e7 = {0};
if ((scc2 < 0.360000014))
{
(s11e7 = scc2);
}
else
{
(s11e7 = (0.360000014 + (0.400000006 * (1.0 - exp(((-(scc2 - 0.360000014)) / 0.400000006))))));
}
float scc3 = s11e7;
return (((scc0 * (scc3 / max(scc2, 9.99999975e-05))) * 0.970000029) + float3(0.0209999997, 0.0215000007, 0.023));
}
void f_luceStoffa__sReflectedLight_0(inout _sReflectedLight_0 scc5, in float3 scc6, in float3 scc7, in float scc8, in float scc9, in float scca)
{
float sccb = (1.0 - clamp(dot(scc6, normalize(scc7)), 0.0, 1.0));
float sccc = ((sccb * sccb) * (1.0 - (0.449999988 * sccb)));
float sccd = (1.0 - smoothstep(0.620000005, 0.910000026, scc9));
float scce = lerp(1.0, (0.170000002 + (0.200000003 * sccd)), scc8);
(scc5._udirectSpecular *= scce);
(scc5._uindirectSpecular *= scce);
(scc5._uindirectDiffuse *= (1.0 + ((scc8 * (0.0900000036 + (0.649999976 * scca))) * sccc)));
}
void f_giaccaNeve_int(inout float3 scd0, in float3 scd1, in float3 scd2, in float3 scd3, in int scd4, in bool scd5, in bool scd6, in float scd7, in float scd8, in float scd9, in float scda, in float scdb)
{
bool scdc = (_uvUvp.y > 0.644999981);
float s11e8 = {0};
if (scdc)
{
(s11e8 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s11e8 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float scdd = s11e8;
float scde = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float scdf = (1.0 - abs(scde));
float sce0 = (scdf * scdf);
float sce1 = abs(_uvRest.x);
float sce2 = dot(vec3_ctor((sce1 - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool s11e9 = (scd4 == 2);
if ((!s11e9))
{
(s11e9 = (scd4 == 5));
}
bool sce3 = s11e9;
float s11ea = {0};
if (sce3)
{
(s11ea = ((sce1 - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s11ea = ((_uvRest.y - 1.38300002) + (0.419999987 * sce1)));
}
float sce4 = s11ea;
float sce5 = (min(sce4, (0.136999995 - sce2)) * 1.45000005);
float s11eb = {0};
if (scdc)
{
(s11eb = (0.870000005 - scdd));
}
else
{
(s11eb = (scdd - 0.0850000009));
}
float sce6 = s11eb;
float sce7 = max(0.000199999995, ((fwidth(sce5) * exp2(_uuScarto)) * 0.550000012));
float sce8 = smoothstep((-sce7), sce7, sce5);
float sce9 = (1.0 - smoothstep((-sce7), sce7, sce6));
float scea = min(abs(sce5), abs(sce6));
float3 sceb = scd1;
float scec = (smoothstep((-sce7), sce7, (sce5 + 0.0430000015)) - sce8);
if ((scd4 >= 0))
{
float s11ec = {0};
if (scdc)
{
(s11ec = sce5);
}
else
{
(s11ec = ((scdd - 0.495000005) + (0.101999998 * sce0)));
}
float sced = s11ec;
float s11ed = {0};
if (scdc)
{
(s11ed = ((0.600000024 - scdd) + (0.0659999996 * scde)));
}
else
{
(s11ed = ((scdd - 0.660000026) + (0.129999995 * sce0)));
}
float scee = s11ed;
float scef = smoothstep((-sce7), sce7, sced);
float scf0 = smoothstep((-sce7), sce7, scee);
float scf1 = (((scdf - 0.600000024) + (0.140000001 * abs((scdd - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, scdd)));
float scf2 = smoothstep((-sce7), sce7, scf1);
if ((scd4 == 1))
{
(sceb = lerp(lerp(scd1, scd3, scec), scd2, sce8));
}
if ((scd4 == 2))
{
float3 s11ee = {0, 0, 0};
if (scdc)
{
(s11ee = scd1);
}
else
{
(s11ee = lerp(lerp(scd1, scd2, scef), lerp(scd1, scd3, ((1.0 - scf2) * ((1.0 - sce8) - scec))), scf0));
}
(sceb = s11ee);
}
if ((scd4 == 3))
{
float s11ef = {0};
if (scdc)
{
(s11ef = sce8);
}
else
{
(s11ef = max(sce8, scf2));
}
(sceb = lerp(scd1, scd2, s11ef));
}
if ((scd4 == 4))
{
(sceb = lerp(scd2, scd1, scf0));
}
if ((scd4 == 5))
{
float3 s11f0 = {0, 0, 0};
if (scdc)
{
(s11f0 = scd1);
}
else
{
(s11f0 = lerp(lerp(scd2, scd3, scef), scd1, scf0));
}
(sceb = s11f0);
}
if ((scd4 == 6))
{
(sceb = lerp(scd1, scd3, scec));
}
bool s11f1 = (!scdc);
if (s11f1)
{
bool s11f3 = (scd4 == 2);
if ((!s11f3))
{
(s11f3 = (scd4 == 4));
}
bool s11f2 = s11f3;
if ((!s11f2))
{
(s11f2 = (scd4 == 5));
}
(s11f1 = s11f2);
}
if (s11f1)
{
float s11f4 = {0};
if ((scd4 == 4))
{
(s11f4 = abs(scee));
}
else
{
(s11f4 = min(abs(sced), abs(scee)));
}
(scea = min(scea, s11f4));
}
bool s11f5 = (scd4 == 1);
if ((!s11f5))
{
(s11f5 = (scd4 == 6));
}
if (s11f5)
{
(scea = min(scea, abs((sce5 + 0.0430000015))));
}
float3 s11f6 = {0, 0, 0};
bool s11f7 = scdc;
if (s11f7)
{
bool s11f8 = (scd4 == 1);
if ((!s11f8))
{
(s11f8 = (scd4 == 3));
}
(s11f7 = s11f8);
}
if (s11f7)
{
(s11f6 = scd2);
}
else
{
(s11f6 = scd1);
}
float3 scf3 = s11f6;
float3 s11f9 = {0, 0, 0};
bool s11fa = (scd4 == 4);
if (s11fa)
{
(s11fa = (!scdc));
}
if (s11fa)
{
(s11f9 = scd2);
}
else
{
float s11fb = {0};
if (scdc)
{
(s11fb = 0.5);
}
else
{
(s11fb = 0.550000012);
}
(s11f9 = (scf3 * s11fb));
}
(sceb = lerp(sceb, s11f9, sce9));
float s11fc = {0};
if (scdc)
{
(s11fc = ((scdd - 0.564999998) + (0.108000003 * scde)));
}
else
{
(s11fc = (scf1 - 0.0939999968));
}
float scf4 = s11fc;
float scf5 = (smoothstep((-sce7), sce7, scf4) * (1.0 - sce9));
float scf6 = (1.0 - smoothstep((0.0130000003 - sce7), (0.0130000003 + sce7), abs((scf4 + 0.0250000004))));
float3 scf7 = lerp((sceb * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s11fd = {0, 0, 0};
if ((scd4 == 0))
{
(s11fd = scd1);
}
else
{
float3 s11fe = {0, 0, 0};
if ((scd4 == 3))
{
(s11fe = scd2);
}
else
{
(s11fe = scd3);
}
(s11fd = s11fe);
}
float3 scf8 = s11fd;
if (scdc)
{
(sceb = lerp(sceb, scf7, (scf5 * 0.899999976)));
(sceb = lerp(sceb, scf8, (scf6 * 0.910000026)));
}
else
{
(sceb = lerp(sceb, scf7, (scf5 * 0.74000001)));
(sceb = lerp(sceb, scf8, (((scf6 * 0.620000005) * (1.0 - sce8)) * (1.0 - sce9))));
}
if (sce3)
{
float scf9 = smoothstep((-sce7), sce7, (sce5 + 0.0340000018));
float3 s11ff = {0, 0, 0};
if ((scd4 == 5))
{
(s11ff = scd3);
}
else
{
(s11ff = scd1);
}
(sceb = lerp(sceb, lerp(s11ff, scd2, sce8), scf9));
(scea = min(scea, abs((sce5 + 0.0340000018))));
}
(scea = min(scea, abs(scf4)));
(scd0 = lerp(sceb, scd0, scdb));
}
float s1200 = {0};
if (scdc)
{
(s1200 = 570.0);
}
else
{
(s1200 = 745.0);
}
float scfa = (scea * s1200);
float s1201 = {0};
if (scdc)
{
(s1201 = 840.0);
}
else
{
(s1201 = 1280.0);
}
float scfb = (_uvUvp.x * s1201);
float scfc = (1.0 - smoothstep(0.850000024, 2.0999999, scd7));
float scfd = (1.0 - smoothstep(0.349999994, (2.79999995 + (scd7 * 0.379999995)), scfa));
float scfe = min(abs((scfa - 3.0)), abs((scfa - 7.5)));
float scff = (1.0 - smoothstep(0.280000001, 1.29999995, scfe));
float sd00 = ((scff * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((scfb / 3.5999999)) - 0.5))))) * scfc);
float sd01 = ((1.0 - smoothstep(2.0, 11.0, scd7)) * (1.0 - scdb));
float s1202 = {0};
if (scdc)
{
(s1202 = 0.0);
}
else
{
(s1202 = smoothstep(0.720000029, 0.954999983, scdf));
}
float sd02 = max(sce9, s1202);
float sd03 = ((sce9 * abs((frac((scfb / 3.79999995)) - 0.5))) * scfc);
float sd04 = ((((0.000339999999 * sd00) - (0.000560000015 * scfd)) - ((0.000220000002 * scff) * scfc)) + (0.000390000001 * sd03));
(sc99 += ((sd04 * sd01) * scd8));
(sc96 *= (1.0 - ((0.25999999 * scfd) * sd01)));
(scd0 *= ((1.0 - (0.0700000003 * sd02)) - (sd01 * (((0.25 * scfd) + ((0.119999997 * scff) * scfc)) + (0.25 * sd03)))));
(scd0 = lerp(scd0, min(float3(0.839999974, 0.839999974, 0.839999974), ((scd0 * 1.49000001) + 0.0460000001)), ((sd00 * 0.769999981) * sd01)));
float s1203 = {0};
if (scd5)
{
(s1203 = 0.785000026);
}
else
{
float s1204 = {0};
if (scd6)
{
(s1204 = 0.833999991);
}
else
{
(s1204 = 0.875999987);
}
(s1203 = s1204);
}
float sd05 = s1203;
float sd06 = lerp(0.5, scd9, (1.0 - smoothstep(0.649999976, 3.0, scd7)));
float sd07 = ((scda - 0.5) * (1.0 - smoothstep(3.0, 11.0, scd7)));
(sc94 = clamp((((sd05 + (0.0799999982 * sd02)) + (0.0759999976 * (sd06 - 0.5))) - (0.0820000023 * sd07)), 0.649999976, 0.949999988));
float s1205 = {0};
if (scd5)
{
(s1205 = 0.159999996);
}
else
{
float s1206 = {0};
if (scd6)
{
(s1206 = 0.219999999);
}
else
{
(s1206 = 0.319999993);
}
(s1205 = s1206);
}
(sc97 = s1205);
float s1207 = {0};
if (scd5)
{
(s1207 = 0.790000021);
}
else
{
(s1207 = 1.0);
}
(sc93 = s1207);
float s1208 = {0};
if (scd5)
{
(s1208 = 0.135000005);
}
else
{
(s1208 = 0.0820000023);
}
(scd0 *= (1.0 + (s1208 * sd07)));
}
float f_coperto(in float3 sd0c, in float sd0d)
{
float sd0e = abs(sd0c.x);
float sd0f = (((sd0e - 0.209999993) * 0.694999993) - ((sd0c.y - 1.42799997) * 0.703000009));
float sd10 = (((sd0e - 0.209999993) * 0.703000009) + ((sd0c.y - 1.42799997) * 0.694999993));
bool s1209 = (sd0f > 0.0149999997);
if (s1209)
{
(s1209 = (sd10 > -0.115000002));
}
bool sd11 = s1209;
bool s120a = sd11;
if (s120a)
{
(s120a = (sd0c.x < 0.0));
}
if (s120a)
{
return (sd0f - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, sd0d))));
}
if (sd11)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, sd0d)) - sd0f) - 0.0199999996);
}
float sd12 = atan_emu(sd0c.x, (-sd0c.z));
float sd13 = max(0.100000001, length(sd0c.xz));
float sd14 = smoothstep(0.860000014, 1.0, sd0d);
float sd15 = ((sd0c.y - 0.800000012) / 0.720000029);
float sd16 = lerp(0.620000005, 0.0, smoothstep((sd15 - 0.100000001), (sd15 + 0.219999999), (sd14 * 1.25)));
float sd17 = (3.14159989 - sd16);
if ((sd12 < 0.0))
{
return ((sd12 + lerp(1.35000002, sd17, smoothstep(0.200000003, 0.419999987, sd0d))) * sd13);
}
return ((lerp(-0.400000006, sd17, smoothstep(0.300000012, 0.839999974, sd0d)) - sd12) * sd13);
}
void f_copreVia_int_int(in int sd19, in int sd1a)
{
if ((_uvPortato > 0.5))
{
bool s120b = (_uvCopre.y < 0.999000013);
if (s120b)
{
(s120b = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s120b)
{
discard;
}
return;
}
bool s1213 = (_uvCopre.y > 0.00999999978);
if (s1213)
{
(s1213 = (_uvCopre.w > 0.5));
}
bool s1212 = s1213;
if (s1212)
{
(s1212 = (sd1a != 8));
}
bool s1211 = s1212;
if (s1211)
{
(s1211 = (sd1a != 20));
}
bool s1210 = s1211;
if (s1210)
{
(s1210 = (sd1a != 6));
}
bool s120f = s1210;
if (s120f)
{
(s120f = (sd19 != 3));
}
bool s120e = s120f;
if (s120e)
{
(s120e = (sd19 != 12));
}
bool s120d = s120e;
if (s120d)
{
bool s1214 = (_uvChi.x > 24.5);
if (s1214)
{
(s1214 = (_uvChi.x < 44.5));
}
(s120d = (!s1214));
}
bool s120c = s120d;
if (s120c)
{
bool s1215 = (_uvChi.x > 44.5);
if (s1215)
{
(s1215 = (_uvChi.x < 49.5));
}
(s120c = (!s1215));
}
if (s120c)
{
float sd1b = abs(_uvRest.x);
float sd1c = (((sd1b - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float sd1d = (((sd1b - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s1216 = (sd1c > 0.0149999997);
if (s1216)
{
(s1216 = (sd1d > -0.115000002));
}
bool sd1e = s1216;
bool s1218 = {0};
if (sd1e)
{
(s1218 = (sd1c < 0.460000008));
}
else
{
bool s1219 = (_uvRest.y > 0.899999976);
if (s1219)
{
bool s121a = (_uvRest.y < 1.42499995);
if ((!s121a))
{
bool s121b = (sd1b > 0.104999997);
if (s121b)
{
(s121b = (_uvRest.y < 1.52999997));
}
(s121a = s121b);
}
(s1219 = s121a);
}
(s1218 = s1219);
}
bool s1217 = s1218;
if (s1217)
{
(s1217 = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s1217)
{
discard;
}
}
bool s121d = (_uvCopre.x > 0.75);
if (s121d)
{
bool s121e = (sd1a == 20);
if ((!s121e))
{
bool s121f = (_uvChi.x > 34.5);
if (s121f)
{
(s121f = (_uvChi.x < 39.5));
}
(s121e = s121f);
}
(s121d = s121e);
}
bool s121c = s121d;
if (s121c)
{
(s121c = (_uvRest.y > 1.51999998));
}
if (s121c)
{
float2 sd1f = (_uvRest.yz - float2(1.53999996, 0.0160000008));
float sd20 = atan_emu(sd1f.x, sd1f.y);
float sd21 = pow(min(1.0, (abs(_uvRest.x) / (0.108000003 + (_uvCopre.z * 0.600000024)))), 1.61300004);
float sd22 = ((lerp(0.284000009, 0.128000006, smoothstep(1.5, 3.51999998, sd20)) + _uvCopre.z) * pow(max(0.0, (1.0 - (sd21 * sd21))), 0.289999992));
if ((sd20 < -0.600000024))
{
(sd20 += 6.28318024);
}
bool s1220 = (sd20 > 1.25999999);
if (s1220)
{
(s1220 = (length(sd1f) > (sd22 - 0.00700000022)));
}
if (s1220)
{
discard;
}
}
bool s1224 = (_uvCopre.x > 0.819999993);
if (s1224)
{
(s1224 = (sd1a == 20));
}
bool s1223 = s1224;
if (s1223)
{
(s1223 = (_uvChi.x < 9.5));
}
bool s1222 = s1223;
if (s1222)
{
(s1222 = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s1221 = s1222;
if (s1221)
{
(s1221 = (_uvRest.y > 1.39999998));
}
if (s1221)
{
discard;
}
}
float f_cas3(in float3 sd24)
{
(sd24 = frac((sd24 * float3(0.103100002, 0.103, 0.0973000005))));
(sd24 += dot(sd24, (sd24.yxz + 33.3300018)));
return frac(((sd24.x + sd24.y) * sd24.z));
}
float f_grumi(in float3 sd26)
{
float3 sd27 = floor(sd26);
float3 sd28 = frac(sd26);
(sd28 = ((sd28 * sd28) * (3.0 - (2.0 * sd28))));
float2 sd29 = {0.0, 1.0};
return lerp(lerp(lerp(f_cas3(sd27), f_cas3((sd27 + sd29.yxx)), sd28.x), lerp(f_cas3((sd27 + sd29.xyx)), f_cas3((sd27 + sd29.yyx)), sd28.x), sd28.y), lerp(lerp(f_cas3((sd27 + sd29.xxy)), f_cas3((sd27 + sd29.yxy)), sd28.x), lerp(f_cas3((sd27 + sd29.xyy)), f_cas3((sd27 + sd29.yyy)), sd28.x), sd28.y), sd28.z);
}
float f_fiocco(in float3 sd2b, in float sd2c)
{
float3 sd2d = floor(sd2b);
float3 sd2e = (frac(sd2b) - 0.5);
float sd2f = f_cas3((sd2d + 7.0));
float3 sd30 = ((vec3_ctor(f_cas3((sd2d + 11.0)), f_cas3((sd2d + 23.0)), f_cas3((sd2d + 37.0))) - 0.5) * 0.5);
float s1225 = {0};
if ((sd2f < sd2c))
{
(s1225 = smoothstep((0.119999997 + ((0.25999999 * sd2f) / max(sd2c, 0.00999999978))), 0.0599999987, length((sd2e - sd30))));
}
else
{
(s1225 = 0.0);
}
return s1225;
}
float4 f_tinta(in float sd32)
{
float4 sd33 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + sd32) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(sd33.xyz = pow(sd33.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return sd33;
}
float4 f_cella_int(in int sd35)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sd35, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 sd37)
{
float sd38 = (abs(sd37.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - sd37.y)) / 0.800000012)));
float sd39 = ((sd37.y - (0.289999992 * sd38)) + ((0.159999996 * sd37.z) * sign(sd37.x)));
float sd3a = ((sd37.y - (0.439999998 * sd38)) + (0.150000006 * sd37.z));
float sd3b = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((sd39 - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((sd39 - 0.259000003))))));
float sd3c = smoothstep(-0.0599999987, 0.0799999982, sd38);
return (((smoothstep(0.140000001, 0.180000007, sd37.y) * sd3b) + ((0.00219999999 * sd3c) * (1.0 - smoothstep(0.0, 0.0820000023, abs((sd3a - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sd3c))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((sd37.y + (0.430000007 * sd38)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 sd3e)
{
float sd3f = abs(sd3e.x);
float s1226 = {0};
if ((sd3e.x < 0.0))
{
(s1226 = -1.0);
}
else
{
(s1226 = 1.0);
}
float sd40 = s1226;
float sd41 = (f_storto((sd3e * 0.800000012)) + (0.349999994 * sd40));
float3 sd42 = (vec3_ctor(sd3f, sd3e.yz) - float3(0.209999993, 1.42799997, 0.0));
float sd43 = dot(sd42, float3(0.694999993, -0.703000009, 0.149000004));
float sd44 = smoothstep(0.165000007, 0.234999999, (sd3f - (max(0.0, (sd3e.y - 1.39999998)) * 0.5)));
float s1227 = {0};
if ((sd3e.z > 0.0))
{
(s1227 = 1.0);
}
else
{
(s1227 = -0.699999988);
}
float sd45 = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, sd3e.y)) * smoothstep(1.24000001, 1.08000004, sd3e.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, sd3f)))) * f_cresta((((sd3e.y + ((0.180000007 * sd3f) * s1227)) / 0.0719999969) + (0.449999988 * sd41))));
float sd46 = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sd43)) * smoothstep(0.5, 0.439999998, sd43)) * f_cresta((((sd43 + (0.0299999993 * sin((atan_emu(sd42.z, (sd42.x + sd42.y)) + sd40)))) / 0.0659999996) + (0.400000006 * sd41))));
return lerp(sd45, sd46, sd44);
}
float f_viva_int(in int sd48, in float sd49)
{
int s1228 = {0};
if ((_uvRest.x < 0.0))
{
(s1228 = 1);
}
else
{
(s1228 = 0);
}
int sd4a = s1228;
float3 sd4b = _uvRest;
if ((sd48 == 3))
{
float4 sd4c = f_cella_int((212 + sd4a));
float4 sd4d = f_cella_int((194 + sd4a));
return (f_pSnodo(sd4b, sd4d.xyz, normalize((sd4d.xyz - sd4c.xyz)), f_cella_int((210 + sd4a)).xyz, sd4d.w, 0.0799999982, sd49) + (f_pAnca_float4(sd4b, sd4c, sd49) * smoothstep(0.860000014, 0.800000012, sd4b.y)));
}
float4 sd4e = f_cella_int((196 + sd4a));
float4 sd4f = f_cella_int((192 + sd4a));
float sd50 = abs(sd4b.x);
float sd51 = {0.0};
if ((sd50 > 0.25))
{
(sd51 = (f_pSnodo(sd4b, sd4f.xyz, normalize((sd4f.xyz - sd4e.xyz)), f_cella_int((208 + sd4a)).xyz, sd4f.w, 0.0579999983, sd49) * smoothstep(0.25, 0.289999992, sd50)));
}
if ((sd50 < 0.340000004))
{
(sd51 += ((f_pSpalla_float4(sd4b, sd4e, sd49) * smoothstep(0.340000004, 0.289999992, sd50)) + (f_pVita_float4(sd4b, f_cella_int(214), sd49) * smoothstep(0.239999995, 0.200000003, sd50))));
}
return sd51;
}
float4 f_grezza(in float sd53)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((sd53 + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 sd55)
{
return pow(sd55.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 sd57)
{
float3 sd58 = frac((vec3_ctor(sd57.xyx) * 0.103100002));
(sd58 += dot(sd58, (sd58.yzx + 33.3300018)));
return frac(((sd58.x + sd58.y) * sd58.z));
}
float f_onde(in float2 sd5a)
{
float2 sd5b = floor(sd5a);
float2 sd5c = frac(sd5a);
(sd5c = ((sd5c * sd5c) * (3.0 - (2.0 * sd5c))));
return lerp(lerp(f_caso(sd5b), f_caso((sd5b + float2(1.0, 0.0))), sd5c.x), lerp(f_caso((sd5b + float2(0.0, 1.0))), f_caso((sd5b + float2(1.0, 1.0))), sd5c.x), sd5c.y);
}
float f_norve(in float2 sd5e)
{
float2 sd5f = floor((abs((frac(sd5e) - 0.5)) * 17.0));
float sd60 = (sd5f.x + sd5f.y);
float sd61 = (((step(sd60, 7.5) * step(0.5, abs((sd5f.x - sd5f.y)))) * step(1.5, abs((sd60 - 4.0)))) + step(sd60, 0.5));
return clamp((sd61 + (step(abs((sd60 - 8.0)), 0.400000006) * step(sd5f.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int sd63, in float2 sd64, in float2 sd65, in float sd66)
{
float2 sd67 = (((sd64 - sd65) / vec2_ctor(sd66, (sd66 * 0.125))) + 0.5);
float2 sd68 = vec2_ctor(((sd67.x + float_ctor_int((sd63 % 2))) * 0.5), (1.0 - (((float_ctor_int((sd63 / 2)) + 1.0) - sd67.y) / 16.0)));
float2 sd69 = (float2(0.5, 0.0625) * (1.0 - _uuPassoStampa));
float2 sd6a = gl_texture2DGrad(_uscritte, sd68, (ddx(sd67) * sd69), (ddy(sd67) * sd69)).xy;
float2 s1229 = {0, 0};
bool s122c = (sd67.x < 0.0);
if ((!s122c))
{
(s122c = (sd67.x > 1.0));
}
bool s122b = s122c;
if ((!s122b))
{
(s122b = (sd67.y < 0.0299999993));
}
bool s122a = s122b;
if ((!s122a))
{
(s122a = (sd67.y > 0.970000029));
}
if (s122a)
{
(s1229 = float2(0.0, 0.0));
}
else
{
(s1229 = sd6a);
}
return s1229;
}
float3 f_fibraCapelli(in float sd6c, in float sd6d, in float sd6e, in float sd6f, in float sd70, in float sd71)
{
float sd72 = (sd6e * 2.39996004);
float sd73 = sin((sd72 + (sd6d * (5.30000019 + (3.9000001 * sd70)))));
float sd74 = (((sd6c * sd71) * (1.60000002 + (frac((sd6e * 0.617999971)) * 0.600000024))) + (sd73 * 0.340000004));
float sd75 = (fwidth(sd74) * exp2(_uuScarto));
float sd76 = (sd6f * (1.0 - smoothstep(0.180000007, 0.639999986, sd75)));
if ((sd76 < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sd77 = (1.0 - smoothstep(0.064000003, 0.239999995, sd75));
float sd78 = ((sd74 * 6.28318501) + sd72);
float sd79 = sin(sd78);
float sd7a = sin(((2.71000004 * sd78) + (sd6d * 2.5999999)));
float sd7b = (((sd79 * 0.209999993) + ((sd77 * 0.104999997) * sd7a)) * sd76);
return vec3_ctor((1.0 + sd7b), (sd76 * ((0.239999995 * cos(sd78)) + ((sd77 * 0.0900000036) * sd7a))), (sd76 * ((0.270000011 * sd73) + (0.159999996 * sd79))));
}
float3 f_irideGente(in float3 sd7d, in float3 sd7e, in float2 sd7f, in float sd80, in float sd81)
{
float2 sd82 = (sd7f - float2(0.262699991, 0.932200015));
float sd83 = length(sd82);
float sd84 = dot(sd7d, float3(0.330000013, 0.330000013, 0.330000013));
float sd85 = (1.0 - smoothstep(1.70000005, 5.0, sd80));
float3 sd86 = (lerp(vec3_ctor(dot(sd7e, float3(0.300000012, 0.550000012, 0.150000006))), sd7e, 0.860000014) * ((sd84 * 3.0) + 0.0700000003));
float sd87 = max(length((fwidth(sd82) * exp2(_uuScarto))), 9.99999975e-05);
bool s122d = (sd85 > 0.00999999978);
if (s122d)
{
(s122d = (sd83 < 0.0219999999));
}
if (s122d)
{
float sd88 = (0.5 + (0.5 * clamp((sd82.y * 53.0), -1.0, 1.0)));
float sd89 = (1.0 - smoothstep(0.000449999992, 0.0027999999, sd87));
float sd8a = atan_emu(sd82.y, (sd82.x + 9.99999997e-07));
float sd8b = ((sd8a * 41.0) + (2.0 * sin(((11.0 * sd8a) + (sd83 * 360.0)))));
float sd8c = ((0.189999998 * sin(sd8b)) + (0.109999999 * sin(((65.0 * sd8a) + (sd83 * 437.0)))));
float sd8d = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sd83 - 0.0109999999) + (0.0013 * sin((sd8a * 14.0)))))));
(sd86 *= (1.0 + (sd85 * (((sd88 - 0.5) * 0.340000004) + (sd89 * (sd8c + (0.109999999 * sd8d)))))));
}
float sd8e = smoothstep(0.0219999999, 0.0599999987, abs(sd82.x));
float3 sd8f = (sd7d * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sd8e));
(sd7d = lerp(sd8f, sd86, (1.0 - smoothstep(0.0175000001, 0.0205000006, sd83))));
(sd7d = lerp(sd7d, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sd83))));
(sd7d *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sd83) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sd83)))));
(sd7d *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sd82.y)) * lerp(1.0, 0.720000029, sd8e)));
return (sd7d * (1.0 - ((0.270000011 * sd85) * smoothstep(0.129999995, 0.5, sd81))));
}
void f_arcoGente(in float2 sd91, in float sd92, in float sd93, in float sd94, inout float sd95, inout float sd96, inout float sd97)
{
float2 sd98 = (vec2_ctor(abs((sd91.x - 0.5)), sd91.y) * 1024.0);
float sd99 = max((fwidth(sd98.x) * exp2(_uuScarto)), (fwidth(sd98.y) * exp2(_uuScarto)));
bool s122f = (sd98.y < 192.0);
if ((!s122f))
{
(s122f = (sd98.y > 338.0));
}
bool s122e = s122f;
if ((!s122e))
{
(s122e = (sd98.x > 153.0));
}
if (s122e)
{
return;
}
float sd9a = ((1.0 - smoothstep(1.39999998, 4.30000019, sd94)) * (1.0 - smoothstep(1.20000005, 4.0, sd99)));
if ((sd9a < 0.00100000005))
{
return;
}
float sd9b = (smoothstep(13.0, 38.0, sd98.x) * (1.0 - smoothstep(95.0, 126.0, sd98.x)));
float sd9c = (sd98.x - 71.0);
float sd9d = ((sd98.y - 253.0) - ((0.00600000005 * sd9c) * sd9c));
float sd9e = ((1.0 - smoothstep(2.0, 10.0, abs(sd9d))) * sd9b);
float sd9f = ((sd98.y - 274.0) - ((0.00999999978 * sd9c) * sd9c));
float sda0 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sd9f))) * sd9b);
float sda1 = smoothstep(0.25, 4.0, abs(sd92));
float sda2 = (sd98.x - 109.0);
float sda3 = (smoothstep(95.0, 114.0, sd98.x) * (1.0 - smoothstep(119.0, 150.0, sd98.x)));
float sda4 = (sd98.y - 296.0);
float sda5 = (sda3 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sda4 - (0.439999998 * sda2))), abs(((sda4 + (0.239999995 * sda2)) + 5.0))))));
float sda6 = ((((1.0 - smoothstep(1.0, 4.0, abs(((sd98.x - 10.0) - ((sd98.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sd98.y)) * (1.0 - smoothstep(247.0, 266.0, sd98.y))) * smoothstep(0.100000001, 2.0, (-sd92)));
float sda7 = (((0.550000012 * sda0) + (sda5 * ((0.360000014 * sd93) + (0.639999986 * sda1)))) + (sda6 * 0.819999993));
(sd95 += (sd9a * ((0.000319999992 * sd9e) - (0.000239999994 * sda7))));
(sd96 += (sd9a * ((0.0759999976 * sd9e) - (0.0340000018 * sda0))));
(sd97 *= (1.0 - ((0.0799999982 * sd9a) * sda7)));
}
float f_peli(in float2 sdaa, in float sdab)
{
float2 sdac = floor(sdaa);
float2 sdad = frac(sdaa);
float sdae = {0.0};
{ for(int sdaf = {-1}; (sdaf < 2); (sdaf++))
{
{ for(int sdb0 = {-1}; (sdb0 < 1); (sdb0++))
{
float2 sdb1 = vec2_ctor(float_ctor_int(sdaf), float_ctor_int(sdb0));
float2 sdb2 = (sdac + sdb1);
if ((f_caso((sdb2 + 3.0)) > sdab))
{
continue;
}
float2 sdb3 = ((sdad - sdb1) - vec2_ctor(f_caso(sdb2), (f_caso((sdb2 + 17.0)) * 0.600000024)));
float sdb4 = sdb3.y;
bool s1230 = (sdb4 < 0.0);
if ((!s1230))
{
(s1230 = ((sdb4 > 1.10000002) + false));
}
if (s1230)
{
continue;
}
float sdb5 = ((f_caso((sdb2 + 31.0)) - 0.5) * 0.899999976);
(sdae = (max(sdae, smoothstep((0.100000001 * (1.14999998 - sdb4)), (0.0299999993 * (1.14999998 - sdb4)), abs((sdb3.x - ((sdb5 * sdb4) * sdb4))))) + 0.0));
}
}
}
}
return sdae;
}
float f_segmento(in float2 sdb7, in float2 sdb8, in float2 sdb9)
{
float2 sdba = (sdb7 - sdb8);
float2 sdbb = (sdb9 - sdb8);
return length((sdba - (sdbb * clamp((dot(sdba, sdbb) / dot(sdbb, sdbb)), 0.0, 1.0))));
}
float3 f_grana(in float2 sdbd)
{
float2 sdbe = ((sdbd * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sdbf = ddx(sdbd);
float2 sdc0 = ddy(sdbd);
float2 sdc1 = abs(((frac(sdbe) * 2.0) - 1.0));
float3 sdc2 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sdc1.x)), (0.0199999996 + (0.129999995 * sdc1.y)), 0.0), (sdbf * float2(1.44000006, 1.20000005)), (sdc0 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sdbe = ((sdbd * float2(2.0999999, 11.0)) + 0.370000005));
(sdc1 = abs(((frac(sdbe) * 2.0) - 1.0)));
float3 sdc3 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sdc1.x)), (0.0199999996 + (0.129999995 * sdc1.y)), 1.0), (sdbf * float2(3.79999995, 2.9000001)), (sdc0 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sdc2, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sdc3, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sdc5, in float sdc6)
{
float3 sdc7 = _uvRest;
float sdc8 = (_uvUvp.x * 0.0500000007);
float4 sdca = f_grezza(50.0);
float3 sdcb = f_lin_float4(sdca);
float3 sdcc = f_lin_float4(f_grezza(51.0));
bool s1231 = (sdc7.y > 1.33500004);
if ((!s1231))
{
bool s1232 = (sdc7.z < 0.0);
if (s1232)
{
(s1232 = (sdc7.y > 1.26400006));
}
(s1231 = s1232);
}
bool sdcd = s1231;
if (sdcd)
{
(sdc8 = min(sdc8, 0.00300000003));
}
float s1233 = {0};
if ((sdc7.y < 1.10000002))
{
(s1233 = (atan_emu(sdc7.x, sdc7.z) * 0.150000006));
}
else
{
(s1233 = (atan_emu(sdc7.x, sdc7.z) * 0.135000005));
}
float sdce = s1233;
float sdcf = (sdc7.y + (0.00109999999 * sin(((sdc7.x * 60.0) + 1.0))));
float sdd0 = (max((fwidth(sdce) * exp2(_uuScarto)), (fwidth(sdcf) * exp2(_uuScarto))) * 1000.0);
float sdd1 = ((abs((frac((sdcf / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sdd2 = max((fwidth(sdcf) * exp2(_uuScarto)), 0.000199999995);
float s1234 = {0};
if (sdcd)
{
(s1234 = 0.0);
}
else
{
(s1234 = 1.0);
}
float sdd3 = ((smoothstep((-sdd2), sdd2, sdd1) * step(0.5, sdca.w)) * s1234);
(sdc5 = lerp(sdcb, sdcc, sdd3));
float sdd4 = (1.0 - smoothstep(0.349999994, 1.10000002, sdd0));
float sdd5 = ((sin(((sdce * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sdd6 = ((sin((((sdcf * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sdce * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sdc5 *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sdd5)) + (0.0500000007 * sdd6)), sdd4));
(sc99 += (((sdd5 * 9.99999975e-05) + (sdd6 * 3.9999999e-05)) * sdd4));
float sdd7 = max((fwidth(sdc8) * exp2(_uuScarto)), 0.000119999997);
float s1235 = {0};
if (sdcd)
{
(s1235 = 0.0);
}
else
{
(s1235 = 1.0);
}
float sdd8 = (smoothstep((0.00680000009 + sdd7), (0.00680000009 - sdd7), sdc8) * s1235);
(sdc5 = lerp(sdc5, (sdcb * 0.939999998), sdd8));
float s1236 = {0};
if (sdcd)
{
(s1236 = 0.0);
}
else
{
(s1236 = 1.0);
}
(sc99 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sdc8)) * s1236));
float sdd9 = (1.0 - smoothstep(0.000199999995, 0.000699999975, (fwidth(sdc8) * exp2(_uuScarto))));
float sdda = (step(0.319999993, frac((((sdce + sdcf) * 1000.0) / 2.5999999))) * sdd9);
if ((!sdcd))
{
float sddb = smoothstep(0.000380000012, 0.000180000003, abs((sdc8 - 0.00520000001)));
float sddc = smoothstep(0.000380000012, 0.000180000003, abs((sdc8 - 0.00359999994)));
(sdc5 = lerp(sdc5, min(float3(1.0, 1.0, 1.0), ((sdcb * 1.25) + 0.0299999993)), ((max(sddb, sddc) * sdda) * 0.800000012)));
(sc99 -= ((max(sddb, sddc) * 0.000159999996) * sdd9));
(sdc5 *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sdc8 - 0.00700000022))))));
}
float s1237 = {0};
if (sdcd)
{
(s1237 = 0.0);
}
else
{
(s1237 = 1.0);
}
float sddd = (((f_onde(vec2_ctor((sdce * 34.0), (sdcf * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sdc8)) * s1237);
(sc99 += (sddd * 0.000699999975));
(sdc5 *= (1.0 + (sddd * 0.100000001)));
float4 sdde = f_grezza(54.0);
(sc94 = lerp(0.620000005, 0.400000006, sdde.x));
(sdc5 *= (1.0 - (0.159999996 * sdde.x)));
(sc96 = 1.0);
(sc93 = 1.0);
(sc97 = 0.119999997);
}
void f_pelleNuda(inout float3 sde0, in float sde1)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sde0, sde1);
return;
}
float4 sde2 = f_grezza(54.0);
bool sde3 = (sde2.w > 0.5);
float3 sde4 = _uvRest;
float sde5 = abs(sde4.x);
float sde6 = (1.0 - smoothstep(3.0, 7.0, sde1));
float s1238 = {0};
if ((sde4.x < 0.0))
{
(s1238 = -1.0);
}
else
{
(s1238 = 1.0);
}
float sde7 = s1238;
bool s1239 = ((sde5 - (max(0.0, (sde4.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s1239)
{
(s1239 = (sde4.y > 0.949999988));
}
bool sde8 = s1239;
float3 sde9 = (vec3_ctor(sde5, sde4.y, sde4.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sdea = (vec3_ctor(sde5, sde4.y, sde4.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sdeb = {0.720000029, -0.693000019, 0.0219999999};
float3 sdec = {0.633000016, -0.680000007, 0.370000005};
float sded = min(0.28580001, dot(sde9, sdeb));
float sdee = max(0.0, dot(sdea, sdec));
float3 sdef = (sde9 - (sdeb * sded));
(sdea -= (sdec * sdee));
if ((dot(sdea, sdea) < dot(sdef, sdef)))
{
(sdef = sdea);
(sded = (0.28580001 + sdee));
}
float sdf0 = atan_emu(dot(sdef, float3(0.711000025, 0.703000009, 0.0)), sdef.z);
float2 s123a = {0, 0};
if (sde8)
{
(s123a = vec2_ctor((sdf0 * 0.0450000018), sded));
}
else
{
float2 s123b = {0, 0};
if ((sde4.y < 0.800000012))
{
(s123b = vec2_ctor((atan_emu((sde5 - 0.100000001), sde4.z) * 0.0599999987), sde4.y));
}
else
{
(s123b = vec2_ctor((atan_emu(sde4.x, sde4.z) * 0.159999996), sde4.y));
}
(s123a = s123b);
}
float2 sdf1 = s123a;
float s123c = {0};
if (sde8)
{
(s123c = smoothstep(0.547999978, 0.469999999, sded));
}
else
{
(s123c = 1.0);
}
float s123d = {0};
bool s123e = (sde4.y > 1.39999998);
if (s123e)
{
(s123e = (!sde8));
}
if (s123e)
{
(s123d = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sde4.z)) * 0.340000004)) - sde4.y)));
}
else
{
(s123d = 1.0);
}
float sdf2 = (s123c * s123d);
float sdf3 = f_onde(((sde4.xy * 21.0) + (sde4.z * 17.0)));
float sdf4 = f_onde(((sdf1 * 260.0) + 3.0));
float sdf5 = (f_onde(((sde4.xy * 95.0) + (sde4.z * 60.0))) - 0.5);
(sde0 *= (1.0 + (sdf5 * float3(0.0500000007, 0.109999999, 0.109999999))));
(sde0 *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sdf3));
(sde0 *= (0.985000014 + (0.0299999993 * sdf4)));
float sdf6 = {0.0};
if (sde8)
{
float s131f = (((sded - 0.287999988) + (0.0199999996 * (sdf3 - 0.5))) / 0.0260000005);
(sdf6 = (((0.800000012 * exp((-(s131f * s131f)))) * smoothstep(-0.200000003, -0.949999988, cos(sdf0))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sded))));
}
else
{
if ((sde4.y < 0.800000012))
{
float s1320 = ((sde4.y - 0.5) / 0.0350000001);
(sdf6 = (exp((-(s1320 * s1320))) * smoothstep(0.0, 0.0599999987, sde4.z)));
}
else
{
float s1321 = ((sde4.y - 1.44000006) / 0.0350000001);
(sdf6 = (((0.550000012 * exp((-(s1321 * s1321)))) * smoothstep(0.0, 0.0500000007, sde4.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sde5)) * smoothstep(1.39999998, 1.46000004, sde4.y))));
}
}
(sde0 = lerp(sde0, (sde0 * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sdf6 * sdf2), 0.0, 1.0) * 0.550000012)));
{
float sdf7 = (smoothstep(0.170000002, 0.25, (sde5 - (max(0.0, (sde4.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sde4.y));
float sdf8 = lerp(sde4.x, (sde7 * (sde5 - 0.100000001)), smoothstep(0.879999995, 0.720000029, sde4.y));
float sdf9 = smoothstep(0.349999994, 0.649999976, (abs(sde4.z) / ((abs(sde4.z) + (abs(sdf8) * 0.75)) + 9.99999975e-05)));
float sdfa = dot(sdef, float3(0.711000025, 0.703000009, 0.0));
float sdfb = smoothstep(0.349999994, 0.649999976, (abs(sdfa) / ((abs(sdfa) + abs(sdef.z)) + 9.99999975e-05)));
float3 sdfc = {1.0, 1.0, 1.0};
if ((sdf7 < 0.995000005))
{
(sdfc = lerp(f_grana(vec2_ctor(((sde4.z * 1.01999998) + 3.0), sde4.y)), f_grana(vec2_ctor(sde4.x, sde4.y)), sdf9));
}
if ((sdf7 > 0.00499999989))
{
(sdfc = lerp(sdfc, lerp(f_grana(vec2_ctor((sdfa + 1.70000005), sded)), f_grana(vec2_ctor((sdef.z + 0.600000024), sded)), sdfb), sdf7));
}
{
float3 sdfd = cross(ddx(sde4), ddy(sde4));
float sdfe = (smoothstep(0.620000005, 0.860000014, (abs(sdfd.y) / max(length(sdfd), 9.99999972e-10))) * step(1.36000001, sde4.y));
if ((sdfe > 0.00999999978))
{
(sdfc = lerp(sdfc, f_grana(vec2_ctor((sde4.x + 5.0), sde4.z)), sdfe));
}
}
(sde0 *= lerp(float3(1.0, 1.0, 1.0), sdfc, sdf2));
}
float s123f = {0};
if ((_uvCav > -5.0))
{
(s123f = _uvCav);
}
else
{
(s123f = 0.0);
}
float sdff = (s123f * sdf2);
(sc96 = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sdff))));
(sde0 = lerp(sde0, (sde0 * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sdff) * 0.5)));
(sc94 = (0.560000002 + (0.0799999982 * sdf3)));
bool s1241 = (!sde8);
if (s1241)
{
(s1241 = (sde4.y > 0.949999988));
}
bool s1240 = s1241;
if (s1240)
{
(s1240 = (sde4.z > 0.0));
}
bool se00 = s1240;
if (se00)
{
float2 se01 = vec2_ctor(sde4.x, (sde4.y - 1.06200004));
float se02 = length((se01 * float2(1.25, 0.800000012)));
float se03 = (smoothstep(0.00850000046, 0.00200000009, length(((se01 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, se02));
(sc99 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, se02)));
(sc99 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((se02 - 0.0104999999)))) * step(1.06200004, sde4.y)));
(sde0 *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (se03 * 0.800000012)));
(sc96 *= (1.0 - (0.449999988 * se03)));
}
bool s1242 = (se00 && sde3);
if (s1242)
{
(s1242 = (sde2.y < 0.5));
}
if (s1242)
{
float se04 = length(vec2_ctor((sde5 - 0.0979999974), (sde4.y - 1.29299998)));
float se05 = (se04 + (0.00159999996 * (f_onde((sde4.xy * 900.0)) - 0.5)));
(sde0 = lerp(sde0, (sde0 * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, se05) * 0.800000012)));
(sc99 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, se04)));
}
if ((sde6 > 0.00999999978))
{
float2 se06 = (sdf1 * 1150.0);
float se07 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(se06.x) * exp2(_uuScarto)), (fwidth(se06.y) * exp2(_uuScarto)))));
if ((se07 > 0.00999999978))
{
float2 se08 = floor(se06);
float2 se09 = ((frac(se06) - 0.5) - ((vec2_ctor(f_caso(se08), f_caso((se08 + 5.0))) - 0.5) * 0.600000024));
float se0a = (smoothstep(0.360000014, 0.0500000007, length(se09)) * (0.300000012 + (0.699999988 * f_caso((se08 + 11.0)))));
(sc99 -= ((se0a * 4.99999987e-05) * se07));
(sde0 *= (1.0 - ((0.100000001 * se0a) * se07)));
(sc99 += (((f_onde((sdf1 * 1900.0)) - 0.5) * 5.99999985e-05) * se07));
}
{
float2 se0b = (sdf1 * 62.0);
float2 se0c = floor(se0b);
float2 se0d = ((frac(se0b) - 0.5) - ((vec2_ctor(f_caso((se0c + 2.0)), f_caso((se0c + 8.0))) - 0.5) * 0.699999988));
float se0e = (step(0.930000007, f_caso((se0c + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(se0d) * (1.20000005 + f_caso((se0c + 4.0))))));
(sde0 = lerp(sde0, (sde0 * float3(0.419999987, 0.300000012, 0.25999999)), (((se0e * sde6) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, ((fwidth(se0b.x) * exp2(_uuScarto)) * 4.0))))));
float2 se0f = (sdf1 * 210.0);
float2 se10 = floor(se0f);
float2 se11 = ((frac(se0f) - 0.5) - ((vec2_ctor(f_caso((se10 + 2.0)), f_caso((se10 + 8.0))) - 0.5) * 0.600000024));
float s1243 = {0};
bool s1244 = sde8;
if ((!s1244))
{
(s1244 = (sde4.y > 1.29999995));
}
if (s1244)
{
(s1243 = 1.0);
}
else
{
(s1243 = 0.200000003);
}
float se12 = (((step(0.800000012, f_caso((se10 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(se11))) * smoothstep(0.5, 0.75, f_onde(((sde4.xy * 13.0) + 4.0)))) * s1243);
(sde0 = lerp(sde0, (sde0 * float3(0.779999971, 0.600000024, 0.519999981)), ((se12 * sde6) * 0.550000012)));
}
bool s1245 = sde3;
if (s1245)
{
(s1245 = (sde2.z > 0.0199999996));
}
if (s1245)
{
float se13 = {0.0};
float2 se14 = sdf1;
if (sde8)
{
(se13 = ((smoothstep(0.239999995, 0.360000014, sded) * (0.550000012 + (0.449999988 * cos((sdf0 - 0.800000012))))) * 0.800000012));
(se14 = vec2_ctor((sdf1.x + (sdf1.y * 0.349999994)), sdf1.y));
}
else
{
if ((sde4.y < 0.800000012))
{
(se13 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sde4.y)));
(se14 = vec2_ctor(((sdf1.x + (0.00999999978 * f_onde((sde4.xy * 38.0)))) + ((sdf1.y * 0.219999999) * sde7)), ((-sdf1.y) * 1.25)));
}
else
{
if ((sde4.z > 0.0))
{
float s1322 = ((sde4.y - 1.32500005) / 0.0500000007);
(se13 = (((exp((-(s1322 * s1322))) * smoothstep(0.135000005, 0.0299999993, sde5)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sde5)) * smoothstep(1.24000001, 1.14999998, sde4.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sde5)) * smoothstep(1.05999994, 0.99000001, sde4.y))));
(se14 = vec2_ctor(((sdf1.x * 1.0) + ((sde7 * (sde4.y - 1.33000004)) * 0.5)), (-sde4.y)));
}
}
}
(se13 *= sde2.z);
float2 se15 = (se14 * float2(560.0, 105.0));
float se16 = (1.0 - smoothstep(0.219999999, 0.649999976, (fwidth(se15.x) * exp2(_uuScarto))));
float se17 = max(f_peli(se15, (se13 * 0.850000024)), f_peli(((se15 * 1.23000002) + 40.0), (se13 * 0.600000024)));
float3 se18 = (f_tinta(5.0).xyz * 0.550000012);
float s1246 = {0};
if ((sde4.y < 0.800000012))
{
(s1246 = 0.400000006);
}
else
{
(s1246 = 0.519999981);
}
(sde0 = lerp(sde0, se18, (((se17 * s1246) * se16) * sde6)));
(sde0 = lerp(sde0, lerp(se18, sde0, 0.550000012), ((se13 * 0.159999996) * smoothstep(1.39999998, 3.0, sde1))));
(sc99 += ((se17 * 9.99999975e-05) * se16));
(sc94 += ((0.100000001 * se17) * se16));
}
}
bool s1248 = sde3;
if (s1248)
{
(s1248 = (sde2.y > 0.5));
}
bool s1247 = s1248;
if (s1247)
{
(s1247 = (!sde8));
}
if (s1247)
{
float se19 = {1.0};
float se1a = smoothstep(-0.0299999993, 0.0299999993, sde4.z);
float2 se1b = vec2_ctor(sde5, sde4.y);
if ((sde4.z > 0.0))
{
float se1c = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sde5))) - sde4.y), (sde4.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sde5))) - (0.419999987 * max(0.0, (sde5 - 0.109999999)))))), -1.0);
(se19 = lerp(max((1.22599995 - sde4.y), (sde4.y - 1.26199996)), se1c, ((se1a * 2.0) - 1.0)));
}
else
{
(se19 = max((1.22599995 - sde4.y), (sde4.y - 1.26199996)));
}
bool s1249 = (sde4.y > 1.25999999);
if (s1249)
{
(s1249 = (_uvCav < -5.0));
}
if (s1249)
{
float2 s124a = {0, 0};
if ((sde4.z > 0.0))
{
(s124a = float2(0.0979999974, 1.32500005));
}
else
{
(s124a = float2(0.100000001, 1.26199996));
}
(se19 = min(se19, (f_segmento(se1b, s124a, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(se1a = smoothstep(-0.075000003, 0.075000003, sde4.z));
float se1d = max(((sde4.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sde5))), ((lerp(0.791000009, 0.799000025, se1a) + (lerp(0.620000005, 0.720000029, se1a) * max(0.0, (sde5 - 0.0299999993)))) - sde4.y));
(se19 = min(se19, se1d));
if ((_uvCav > -5.0))
{
(sde0 *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, se19))));
(se19 += 0.00700000022);
}
float se1e = max((fwidth(se19) * exp2(_uuScarto)), 0.000250000012);
float se1f = smoothstep(se1e, (-se1e), se19);
float4 se20 = f_grezza(50.0);
float3 se21 = f_lin_float4(se20);
float3 se22 = f_lin_float4(f_grezza(51.0));
float3 se23 = lerp(se21, se22, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sde4.x + sde4.y) * 138.0)) * 0.5)) * step(0.5, se20.w)));
float se24 = (1.0 - smoothstep(0.300000012, 1.20000005, ((fwidth(sdf1.x) * exp2(_uuScarto)) * 1000.0)));
float se25 = ((sin((sdf1.x * 5200.0)) * 0.5) + 0.5);
(se23 *= (0.899999976 + ((0.100000001 * se25) * se24)));
float se26 = smoothstep(-0.00499999989, -0.00419999985, se19);
float se27 = (smoothstep(0.000600000028, 0.000199999995, abs((se19 + 0.0046000001))) * step(0.300000012, frac(((sdf1.x + sdf1.y) * 330.0))));
(se23 = lerp(se23, (se21 * 0.860000014), se26));
(se23 *= (1.0 - ((0.300000012 * se27) * se24)));
(sde0 *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, se19)) * (1.0 - se1f))));
(sde0 = lerp(sde0, se23, se1f));
(sc94 = lerp(sc94, 0.550000012, se1f));
(sc99 = lerp(sc99, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, se19)) + (0.00039999999 * se26)) - ((0.000300000014 * se27) * se24)) + ((5.99999985e-05 * se25) * se24)), se1f));
}
bool s124b = sde3;
if (s124b)
{
(s124b = (sde2.x > 0.0199999996));
}
if (s124b)
{
(sc94 -= ((0.129999995 * sde2.x) * smoothstep(0.349999994, 0.75, f_onde(((sde4.xy * 34.0) + (sde4.z * 23.0))))));
float2 se28 = (sdf1 * float2(170.0, 140.0));
float2 se29 = floor(se28);
float2 se2a = ((frac(se28) - 0.5) - ((vec2_ctor(f_caso((se29 + 6.0)), f_caso((se29 + 9.0))) - 0.5) * 0.5));
float se2b = step(0.930000007, f_caso((se29 + 13.0)));
float se2c = length((se2a * float2(1.14999998, 0.850000024)));
float se2d = (0.100000001 + (0.200000003 * f_caso((se29 + 27.0))));
float se2e = (((se2b * smoothstep(se2d, (se2d * 0.600000024), se2c)) * sde6) * (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(se28.x) * exp2(_uuScarto)))));
(sc94 = lerp(sc94, 0.140000001, se2e));
}
}
void f_elastico(inout float3 se30)
{
float se31 = _uvRest.y;
float se32 = atan_emu(_uvRest.x, _uvRest.z);
float se33 = max((fwidth(se31) * exp2(_uuScarto)), ((fwidth(se32) * exp2(_uuScarto)) * 0.150000006));
float se34 = (1.0 - smoothstep(0.000600000028, 0.00219999999, se33));
float se35 = smoothstep(0.952000022, 0.953499973, se31);
float se36 = ((sin(((se32 * 95.0) + (1.5 * sin((se32 * 23.0))))) * 0.5) + 0.5);
(se30 *= (1.0 - (((0.159999996 * se35) * se36) * se34)));
(sc99 += (((se35 * se36) * 0.000899999985) * se34));
float se37 = max(smoothstep(0.000699999975, 0.000300000014, abs((se31 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((se31 - 0.967999995))));
(se37 = (max(se37, smoothstep(0.000699999975, 0.000300000014, abs((se31 - 0.633000016)))) * step(0.349999994, frac((se32 * 62.0)))));
(se30 = lerp(se30, ((se30 * 1.70000005) + 0.0599999987), ((se37 * se34) * 0.600000024)));
(sc99 -= ((se37 * 0.000199999995) * se34));
(se30 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((se31 - 0.951499999)))) * se34)));
if ((_uvRest.z > 0.0))
{
float se38 = _uvRest.x;
float se39 = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((se38 * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((se38 * 260.0)))))));
(se39 = min(se39, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(se39 = min(se39, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float se3a = max((fwidth(se39) * exp2(_uuScarto)), 0.000199999995);
float se3b = smoothstep((0.00209999993 + se3a), (0.00209999993 - se3a), se39);
(se30 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, se39)) * (1.0 - se3b))));
(se30 = lerp(se30, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((se31 + se38) * 2600.0))) * se34))), se3b));
(sc99 = lerp(sc99, (0.00109999999 * sqrt(max(0.0, (1.0 - ((se39 * se39) / 4.80000017e-06))))), se3b));
}
}
float f_dirndl(inout float3 se3d, in float3 se3e, in float3 se3f, in float se40)
{
float3 se41 = _uvRest;
float se42 = abs(se41.x);
float se43 = (abs(atan_emu(se41.x, (se41.z + 0.00499999989))) / 1.57079995);
float se44 = step(0.0, se41.z);
float se45 = se41.y;
float se46 = {0.0};
if ((se41.z < 0.0))
{
(se43 = (2.0 - se43));
}
float se47 = max((fwidth(se45) * exp2(_uuScarto)), max((fwidth(se42) * exp2(_uuScarto)), 0.000199999995));
float se48 = (1.0 - smoothstep(0.00039999999, 0.00159999996, se47));
float s1323 = (se43 / 0.340000004);
float se49 = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s1323 * s1323))))));
float se4a = lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, se45));
float s124c = {0};
if ((se45 > 1.01999998))
{
(s124c = max((se45 - se49), (se42 - se4a)));
}
else
{
(s124c = -1.0);
}
float se4b = s124c;
float se4c = smoothstep((-se47), se47, se4b);
(se3d = lerp(se3d, se3f, se4c));
float se4d = smoothstep((0.00340000005 + se47), (0.00340000005 - se47), abs((se4b + 0.00340000005)));
(se3d = lerp(se3d, (se3e * 0.920000017), se4d));
(se46 += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((se4b + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, se4b)) * se4c)));
(se3d *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, se4b)) * se4c) * (1.0 - se4d))));
float se4e = (smoothstep(0.00449999981, 0.0, abs((se4b - 0.0120000001))) * se4c);
(se46 += ((((se4e * 0.00079999998) * (0.5 + (0.5 * sin((se41.x * 900.0))))) * se48) * step(se42, (se4a - 0.0120000001))));
float se4f = (((1.0 - se4c) * (1.0 - se4d)) * step(1.03600001, se45));
if ((se4f > 0.0))
{
float se50 = (se42 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, se45))));
(se46 -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(se50))) * se4f));
(se3d *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(se50))) * se4f) * (0.400000006 + (0.600000024 * se48)))));
bool s124d = (se44 > 0.5);
if (s124d)
{
(s124d = (se42 < 0.0500000007));
}
if (s124d)
{
float se51 = smoothstep((0.0205000006 + se47), (0.0205000006 - se47), se42);
(se3d = lerp(se3d, (se3d * 0.620000005), (se51 * se4f)));
float se52 = smoothstep((0.00240000011 + se47), (0.00240000011 - se47), abs((se42 - 0.0225000009)));
(se3d = lerp(se3d, (se3e * 0.920000017), (se52 * se4f)));
(se46 += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((se42 - 0.0225000009)))) * se4f));
float se53 = ((se45 - 1.05200005) / 0.0344999991);
float se55 = frac(se53);
float se56 = (step(0.0, se53) * step(se53, 6.0));
if ((se56 > 0.5))
{
float se57 = abs((se41.x - lerp(-0.0270000007, 0.0270000007, se55)));
float se58 = abs((se41.x - lerp(0.0270000007, -0.0270000007, se55)));
float se59 = (min(se57, se58) * 0.819999993);
float se5a = (smoothstep((0.00170000002 + se47), (0.00170000002 - se47), se59) * step(se42, 0.0270000007));
float s124e = {0};
if ((se57 < se58))
{
(s124e = se41.x);
}
else
{
(s124e = (-se41.x));
}
float se5b = (0.800000012 + ((0.280000001 * sin(((se41.y + s124e) * 3400.0))) * se48));
(se3d *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, se59)) * (1.0 - se5a)) * step(se42, 0.0280000009))));
(se3d = lerp(se3d, (((se3e * 1.25) * se5b) + 0.0199999996), se5a));
(se46 += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((se59 * se59) / 2.90000003e-06))))) * se5a));
}
float se5c = length(vec2_ctor((se42 - 0.0274999999), ((se55 - step(0.5, se55)) * 0.0344999991)));
float se5d = (step(-0.300000012, se53) * step(se53, 6.30000019));
float se5e = (smoothstep((0.00359999994 + se47), (0.00359999994 - se47), se5c) * se5d);
(se3d = lerp(se3d, float3(0.620000005, 0.579999983, 0.5), se5e));
(se3d = lerp(se3d, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + se47), (0.00150000001 - se47), se5c) * se5d)));
(se46 += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((se5c - 0.00260000001)))) * se5d));
(sc94 = lerp(sc94, 0.349999994, se5e));
}
}
float se5f = (se43 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - se45) / 0.504999995), 0.0, 1.0)));
float se60 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - se45) / 0.529999971), 0.0, 1.0), 0.720000029)));
float se61 = max(((se5f * 1.57079995) * se60), (0.527999997 - se45));
bool s124f = (se44 > 0.5);
if (s124f)
{
(s124f = (se45 < 1.00999999));
}
if (s124f)
{
float se62 = max((fwidth(se61) * exp2(_uuScarto)), 0.000300000014);
float se63 = smoothstep(se62, (-se62), se61);
(se3d = lerp((se3d * (1.0 - (0.300000012 * smoothstep(0.00999999978, 0.0, se61)))), se3e, se63));
(se46 += (0.00120000006 * smoothstep(0.00150000001, -0.00150000001, se61)));
float se64 = (1.0 - smoothstep(0.000500000024, 0.00179999997, se62));
(se3d *= (1.0 - ((0.219999999 * smoothstep(0.00120000006, 0.0, abs((se61 + 0.0109999999)))) * se64)));
(se3d = lerp(se3d, min(float3(1.0, 1.0, 1.0), ((se3d * 1.5) + 0.0399999991)), (((smoothstep(0.000899999985, 0.00039999999, abs((se61 + 0.0092000002))) * step(0.400000006, frac(((se41.x + se45) * 210.0)))) * se64) * 0.699999988)));
float se65 = (smoothstep(0.944999993, 1.0, se45) * se63);
(se46 += ((se65 * 0.00159999996) * sin(((se41.x * 420.0) + (2.0 * sin((se41.x * 90.0)))))));
(se3d *= (1.0 - (((0.119999997 * se65) * (0.5 + (0.5 * sin(((se41.x * 420.0) + (2.0 * sin((se41.x * 90.0)))))))) * se48)));
}
float se66 = (abs((se45 - 1.01800001)) - 0.0185000002);
float s1250 = {0};
if ((se42 < 0.200000003))
{
(s1250 = smoothstep(se47, (-se47), se66));
}
else
{
(s1250 = 0.0);
}
float se67 = s1250;
(se3d *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, se66)) * step(0.0, se66)) * step(se42, 0.200000003))));
(se3d = lerp(se3d, (se3e * 0.899999976), se67));
(se46 += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, se66)) * step(se42, 0.200000003)));
(se3d = lerp(se3d, min(float3(1.0, 1.0, 1.0), ((se3e * 1.35000002) + 0.0299999993)), ((((se67 * smoothstep(0.000899999985, 0.00039999999, abs((se66 + 0.00350000011)))) * step(0.400000006, frac((atan_emu(se41.x, se41.z) * 32.0)))) * se48) * 0.699999988)));
return (se46 * se40);
}
float f_cappuccio(inout float3 se69, in float se6a, in bool se6b, in float se6c)
{
float se6d = ((_uvUvp.x - 0.200000003) / 0.519999981);
float se6e = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float se6f = (se6d * 660.0);
float se70 = (se6e * 275.0);
float se71 = {0.0};
float se72 = (abs((abs((se6d - 0.5)) - lerp(0.155000001, 0.100000001, se6e))) * 660.0);
float se73 = step(0.419999987, frac((se70 * 0.300000012)));
float se74 = step(0.419999987, frac((se6f * 0.300000012)));
float se75 = max((fwidth(se6f) * exp2(_uuScarto)), (fwidth(se70) * exp2(_uuScarto)));
float se76 = (se6c * (1.0 - smoothstep(0.5, 1.60000002, se75)));
float se77 = exp((((-se72) * se72) / 1.60000002));
float s1324 = ((se72 - 3.20000005) / 2.4000001);
float se78 = exp((-(s1324 * s1324)));
float se79 = (smoothstep(0.75, 0.300000012, abs((se72 - 4.19999981))) * se73);
(se71 += (((-0.00109999999 * se77) + (0.000500000024 * se78)) + ((0.000349999988 * se79) * se76)));
(se69 *= (1.0 - ((0.379999995 * se77) * se6c)));
(se69 = lerp(se69, ((se69 * 1.5) + 0.0199999996), ((se79 * se76) * 0.75)));
float se7a = (se70 - 21.0);
float se7b = exp((((-se7a) * se7a) / 1.5));
float se7c = (smoothstep(0.75, 0.300000012, abs((se7a - 3.0))) * se74);
float s1325 = ((se70 - 9.0) / 5.0);
float se7d = exp((-(s1325 * s1325)));
(se71 += (((-0.000899999985 * se7b) + ((0.000899999985 * se7d) * (0.850000024 + (0.150000006 * sin(((se6f * 0.550000012) + (3.0 * f_onde(vec2_ctor((se6f * 0.0399999991), 3.0))))))))) + ((0.000349999988 * se7c) * se76)));
(se69 *= (1.0 - ((0.340000004 * se7b) * se6c)));
(se69 = lerp(se69, ((se69 * 1.5) + 0.0199999996), ((se7c * se76) * 0.75)));
float se7e = (f_onde(vec2_ctor((se70 * 0.0850000009), ((se72 * 0.0199999996) + 7.0))) - 0.5);
float se7f = (f_onde(vec2_ctor((se6f * 0.0949999988), (se70 * 0.0199999996))) - 0.5);
(se71 += (((0.00159999996 * se7e) * exp(((-se72) / 11.0))) + ((0.00139999995 * se7f) * exp(((-abs(se7a)) / 9.0)))));
if ((se6a > 0.5))
{
float2 se80 = (vec2_ctor(se6f, se70) * 0.550000012);
(se69 *= (1.0 - (((0.100000001 * se76) * sin((se80.x * 6.28299999))) * sin((se80.y * 6.28299999)))));
float2 se81 = (abs(vec2_ctor((se6f - 330.0), (se70 - 236.0))) - float2(15.0, 8.0));
float se82 = smoothstep(0.600000024, -0.600000024, max(se81.x, se81.y));
(se69 = lerp(se69, float3(0.0350000001, 0.0350000001, 0.0350000001), se82));
(se69 = lerp(se69, float3(0.550000012, 0.550000012, 0.550000012), ((((se82 * se76) * step(0.5, f_onde(vec2_ctor((se6f * 0.899999976), (floor((se70 * 0.280000001)) * 9.0))))) * step(abs((se70 - 236.0)), 4.5)) * step(abs((se6f - 330.0)), 11.0))));
}
return (se71 * se6c);
}
float f_attaccatura(in float se88, in float se89)
{
if ((se88 < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((se88 * 0.100000001)))) + ((se89 * 0.0299999993) * smoothstep(10.0, 34.0, se88))) - ((0.0240000002 * smoothstep(32.0, 50.0, se88)) * (1.0 - (se89 * 0.5))));
}
if ((se88 < 65.0))
{
return lerp((1.72809994 + (se89 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, se88));
}
if ((se88 < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, se88));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, se88));
}
float f_roughnessToMip(const float se8e)
{
float se8f = clamp(se8e, 0.0, 1.0);
return ((5.0 * se8f) * (2.0 - se8f));
}
float3 f_getIBLIrradiance(const float3 se91)
{
float3 se92 = f_transformNormalByInverseViewMatrix(se91, _uviewMatrix);
float4 se93 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), se92), 5.0);
return ((3.14159274 * se93.xyz) * _uenvMapIntensity);
}
float3 f_getIBLRadiance(const float3 se95, const float3 se96, const float se97)
{
float3 se98 = reflect((-se95), se96);
(se98 = normalize(lerp(se98, se96, f_pow4(se97))));
(se98 = f_transformDirectionByInverseViewMatrix(se98, _uviewMatrix));
float4 se99 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), se98), f_roughnessToMip(se97));
return (se99.xyz * _uenvMapIntensity);
}
float3 f_cieloVerso(in float3 seba)
{
float sebb = (dot(seba.xz, _uuSoleA) / max(length(seba.xz), 9.99999975e-05));
float3 sebc = gl_texture2DLod(_uuCieloT, vec2_ctor(((sqrt(max(0.0, (0.5 - (0.5 * sebb)))) * 0.96875) + 0.015625), ((sqrt(max(seba.y, 0.0)) * 0.96875) + 0.015625)), 0.0).xyz;
float sebd = smoothstep(0.0399999991, 0.550000012, seba.y);
return (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(dot(sebc, float3(0.212599993, 0.715200007, 0.0722000003))), sebc, (1.0 + (0.620000005 * sebd)))) * (1.0 + (0.239999995 * sebd)));
}
float f_nubeSopra(in float2 sec4)
{
float2 sec5 = ((sec4 + _uuNubiDove.xy) * _uuNubiDove.w);
float sec6 = gl_texture2DLod(_uuNubi, sec5, 1.5).x;
float s1251 = {0};
if ((_uuFine > 1.5))
{
(s1251 = gl_texture2DLod(_uuNubi, ((mul(transpose(float2x2(0.370000005, 0.930000007, -0.930000007, 0.370000005)), sec5) * 0.430000007) + 0.370000005), 1.0).y);
}
else
{
(s1251 = sec6);
}
return ((sec6 * 0.680000007) + (s1251 * 0.319999993));
}
float3 f_aria_(in float3 sec8)
{
float sec9 = length(_uvFoschiaDir);
bool s1253 = (_uuPiani.x > 0.00999999978);
if (s1253)
{
(s1253 = (sec9 > _uuPiani.y));
}
bool s1252 = s1253;
if (s1252)
{
(s1252 = (sec9 < 240.0));
}
if (s1252)
{
(sec8 = lerp(sec8, (((_uuCubo[2] * 0.620000005) + (_uuRimbalzo * 0.379999995)) * 0.318300009), (((_uuPiani.x * _uuPiani.w) * (1.0 - exp(((_uuPiani.y - sec9) * _uuPiani.z)))) * (1.0 - smoothstep(90.0, 240.0, sec9)))));
}
if (((sec9 * ((_uuRay.z + _uuAria.x) + (_uuAria.y * 3.0))) < 0.00400000019))
{
return sec8;
}
float3 seca = (_uvFoschiaDir / max(sec9, 0.00100000005));
float secb = (_uvFoschiaDir.y / _uuAria.z);
float secc = exp(((-max((_ucameraPosition.y - _uuAria.w), (-_uuAria.z))) / _uuAria.z));
float s1254 = {0};
if ((abs(secb) < 0.00100000005))
{
(s1254 = secc);
}
else
{
(s1254 = ((secc * (1.0 - exp((-clamp(secb, -30.0, 30.0))))) / secb));
}
float secd = s1254;
float3 sece = exp(((-sec9) * ((_uuRay + _uuAria.x) + (_uuAria.y * min(secd, 3.0)))));
return ((sec8 * sece) + (f_cieloVerso(vec3_ctor(seca.x, max(seca.y, 0.0350000001), seca.z)) * (1.0 - sece)));
}
float f_ombraGrande(in float3 sed0)
{
float sed1 = {1.0};
float2 sed2 = ((sed0.xz - _uuMontiDove.x) / _uuMontiDove.y);
bool s1255 = (_uuMontiDove.z > 0.0);
if (s1255)
{
(s1255 = (max(abs((sed2.x - 0.5)), abs((sed2.y - 0.5))) < 0.497999996));
}
if (s1255)
{
float sed3 = (gl_texture2DLod(_uuMonti, sed2, 0.0).x - sed0.y);
(sed1 -= (_uuMontiDove.z * smoothstep(_uuMontiDove.w, (_uuMontiDove.w * 4.19999981), sed3)));
}
if ((_uuNubiQ.z > 0.0))
{
float2 sed4 = (sed0.xz + ((_uuSoleV.xz / max(_uuSoleV.y, 0.119999997)) * (_uuNubiDove.z - sed0.y)));
(sed1 *= (1.0 - (_uuNubiQ.z * smoothstep(_uuNubiQ.x, _uuNubiQ.y, f_nubeSopra(sed4)))));
}
return sed1;
}
float3 f_luceCielo(in float3 sed6, in float sed7)
{
float3 sed8 = (sed6 * sed6);
float3 s1256 = {0, 0, 0};
if ((sed6.x > 0.0))
{
(s1256 = _uuCubo[0]);
}
else
{
(s1256 = _uuCubo[1]);
}
float3 s1257 = {0, 0, 0};
if ((sed6.y > 0.0))
{
(s1257 = _uuCubo[2]);
}
else
{
(s1257 = _uuCubo[3]);
}
float3 s1258 = {0, 0, 0};
if ((sed6.z > 0.0))
{
(s1258 = _uuCubo[4]);
}
else
{
(s1258 = _uuCubo[5]);
}
float3 sed9 = (((sed8.x * s1256) + (sed8.y * s1257)) + (sed8.z * s1258));
return (sed9 + ((_uuRimbalzo * (0.5 - (0.5 * sed6.y))) * (0.300000012 + (0.699999988 * sed7))));
}
float3 f_luceCase(in float3 sedb, in float3 sedc)
{
float3 sedd = {0.0, 0.0, 0.0};
{ for(int sede = {0}; (sede < 4); (sede++))
{
float3 sedf = (_uuCase[int_ctor(clamp(float_ctor_int(sede), 0.0, 3.0))].xyz - sedb);
float see0 = dot(sedf, sedf);
float see1 = max(_uuCase[int_ctor(clamp(float_ctor_int(sede), 0.0, 3.0))].w, 0.00999999978);
float see2 = (see0 / (see1 * see1));
(sedd += (((float3(1.0, 0.600000024, 0.25999999) * (0.349999994 + (0.649999976 * max(0.0, (dot(sedc, sedf) / sqrt((see0 + 1.0))))))) * step(0.0199999996, _uuCase[int_ctor(clamp(float_ctor_int(sede), 0.0, 3.0))].w)) / (1.0 + (see2 * (1.0 + (see2 * (0.400000006 + see2)))))));
}
}
return sedd;
}
float3 f_luceLumi(in float3 see4, in float3 see5)
{
float3 see6 = {0.0, 0.0, 0.0};
{ for(int see7 = {0}; (see7 < 8); (see7++))
{
float4 see8 = _uuLumi[int_ctor(clamp(float_ctor_int(see7), 0.0, 7.0))];
if ((see8.w <= 0.0))
{
break;
}
float3 see9 = (see8.xyz - see4);
float seea = dot(see9, see9);
float seeb = (seea / (see8.w * see8.w));
if ((seeb > 30.0))
{
continue;
}
float4 seec = _uuLumiC[int_ctor(clamp(float_ctor_int(see7), 0.0, 7.0))];
(see9 /= sqrt((seea + 0.00400000019)));
float seed = (1.0 - (seeb / 30.0));
(see6 += (seec.xyz * (((((0.100000001 + (0.899999976 * max(0.0, dot(see5, see9)))) * lerp(1.0, smoothstep(-0.0500000007, 0.449999988, see9.y), seec.w)) * seed) * seed) / (1.0 + (seeb * (1.0 + (seeb * 0.349999994)))))));
}
}
return see6;
}
void f_insieme_(inout float3 sef0, inout float sef1, inout float sef2, inout float3 sef3)
{
float3 sef4 = (_ucameraPosition + _uvFoschiaDir);
(seb4 = f_ombraGrande(sef4));
if (((_uuMateria.x + _uuMateria.y) <= 0.0))
{
return;
}
float3 sef5 = normalize(mul(sef3, transpose(mat3_ctor(_uviewMatrix))));
float sef6 = (1.0 - smoothstep(60.0, 140.0, _uvFogDepth));
if ((_uuMateria.x > 0.0))
{
float sef7 = _uuMateria.x;
float sef8 = max(sef0.x, max(sef0.y, sef0.z));
float sef9 = min(sef0.x, min(sef0.y, sef0.z));
float sefa = ((sef8 - sef9) / max(sef8, 0.00100000005));
float sefb = dot(sef0, float3(0.212599993, 0.715200007, 0.0722000003));
float3 sefc = lerp(sef0, vec3_ctor(sefb), (0.0299999993 + ((0.109999999 * smoothstep(0.620000005, 1.0, sefa)) * smoothstep(0.0500000007, 0.400000006, sef8))));
(sefc = ((min(sefc, float3(1.0, 1.0, 1.0)) * 0.860000014) + 0.0140000004));
bool s1259 = (sef6 > 0.0);
if (s1259)
{
(s1259 = (_uuFine > 0.5));
}
if (s1259)
{
float2 s125a = {0, 0};
if ((abs(sef5.y) > 0.699999988))
{
(s125a = sef4.xz);
}
else
{
float s125b = {0};
if ((abs(sef5.x) > abs(sef5.z)))
{
(s125b = sef4.z);
}
else
{
(s125b = sef4.x);
}
(s125a = vec2_ctor(s125b, sef4.y));
}
float2 sefd = s125a;
float4 sefe = f_texture2D(_uuPolvere, (sefd * 0.370000005));
float4 seff = f_texture2D(_uuPolvere, ((sefd * float2(1.89999998, 0.159999996)) + 0.310000002));
float sf00 = (1.0 - smoothstep(0.300000012, 0.600000024, abs(sef5.y)));
(sefc *= (1.0 + (sef6 * ((((sefe.x - 0.5) * 0.100000001) + ((sefe.z - 0.5) * 0.0700000003)) - ((sf00 * smoothstep(0.560000002, 0.800000012, seff.y)) * 0.0199999996)))));
(sef1 = clamp((sef1 + (((sef6 * (sefe.w - 0.5)) * 0.159999996) * step(0.119999997, sef1))), 0.0399999991, 1.0));
}
(sef0 = lerp(sef0, sefc, sef7));
bool s125c = (sef2 < 0.5);
if (s125c)
{
(s125c = (sef1 > 0.119999997));
}
if (s125c)
{
(sef1 = lerp(sef1, max(sef1, 0.340000004), sef7));
}
}
float sf01 = {0.0};
float sf02 = {0.0};
float sf03 = {0.0};
float2 sf04 = {0.0, 0.0};
bool s125e = (_uuOrmeDove.w > 0.0);
if (s125e)
{
(s125e = (sef5.y > 0.600000024));
}
bool s125d = s125e;
if (s125d)
{
(s125d = (max(abs((sef4.x - _uuOrmeDove.x)), abs((sef4.z - _uuOrmeDove.y))) < ((_uuOrmeDove.z * 0.5) - 0.5)));
}
if (s125d)
{
float2 sf05 = (sef4.xz / _uuOrmeDove.z);
float4 sf06 = gl_texture2DLod(_uuOrme, sf05, 0.0);
bool s125f = ((sf06.x + sf06.z) > 0.00999999978);
if (s125f)
{
(s125f = (abs((frac(((sf06.y - (sef4.y / 16.0)) + 0.5)) - 0.5)) < 0.00899999961));
}
if (s125f)
{
float sf07 = (0.0179999992 / _uuOrmeDove.z);
(sf02 = sf06.x);
(sf03 = sf06.z);
(sf04 = (vec2_ctor(gl_texture2DLod(_uuOrme, (sf05 + vec2_ctor(sf07, 0.0)), 0.0).x, gl_texture2DLod(_uuOrme, (sf05 + vec2_ctor(0.0, sf07)), 0.0).x) - sf06.x));
}
}
if ((sf02 > 0.0))
{
(sef0 *= (1.0 - (0.239999995 * sf02)));
(sef1 *= (1.0 - (0.300000012 * sf02)));
(sef3 = normalize(lerp(sef3, mul(transpose(_uviewMatrix), vec4_ctor(normalize((sef5 + (vec3_ctor(sf04.x, 0.0, sf04.y) * 1.60000002))), 0.0)).xyz, 0.800000012)));
}
float sf08 = (_uuFresca.x * abs(_uuMateria.z));
float3 sf09 = sef4;
bool s1260 = (sf08 > 0.00400000019);
if (s1260)
{
(s1260 = (sef5.y > -0.349999994));
}
if (s1260)
{
float4 sf0a = f_texture2D(_uuPolvere, ((sf09.xz * 0.829999983) + (sf09.y * float2(0.639999986, -0.610000014))));
float4 sf0b = f_texture2D(_uuPolvere, ((sf09.xz * 4.69999981) + (sf09.y * float2(3.70000005, -3.5))));
float sf0c = ((((sef5.y + ((0.300000012 * max(0.0, dot(sef5.xz, float2(-0.800000012, 0.600000024)))) * (1.0 - max(0.0, sef5.y)))) + ((sf0a.y - 0.5) * 0.340000004)) + ((sf0b.x - 0.5) * 0.300000012)) + ((sf0b.z - 0.5) * 0.159999996));
float sf0d = lerp(1.24000001, 0.439999998, sqrt(sf08));
float sf0e = {0.0700000003};
if ((_uuSpoglie[0].w > 0.0))
{
float sf0f = {0.0};
{ for(int sf10 = {0}; (sf10 < 6); (sf10++))
{
if ((_uuSpoglie[int_ctor(clamp(float_ctor_int(sf10), 0.0, 5.0))].w > 0.0))
{
(sf0f = max(sf0f, (((1.0 - smoothstep(0.600000024, 1.0, (((length((sef4.xz - _uuSpoglie[int_ctor(clamp(float_ctor_int(sf10), 0.0, 5.0))].xz)) / _uuSpoglie[int_ctor(clamp(float_ctor_int(sf10), 0.0, 5.0))].w) + ((sf0a.z - 0.5) * 0.5)) + ((sf0b.y - 0.5) * 0.25)))) * smoothstep(0.100000001, 0.219999999, (sef4.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(sf10), 0.0, 5.0))].y))) * (1.0 - smoothstep(2.0, 2.79999995, ((sef4.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(sf10), 0.0, 5.0))].y) / _uuSpoglie[int_ctor(clamp(float_ctor_int(sf10), 0.0, 5.0))].w))))));
}
}
}
(sf0d += (sf0f * 0.850000024));
}
float sf11 = smoothstep((sf0d - sf0e), (sf0d + sf0e), sf0c);
bool s1261 = (sf11 > 0.0);
if (s1261)
{
(s1261 = (_uuSuoloDove.w != 0.0));
}
if (s1261)
{
float2 sf12 = ((sef4.xz - _uuSuoloDove.xy) / abs(_uuSuoloDove.w));
if ((max(abs(sf12.x), abs(sf12.y)) < 0.49000001))
{
float4 sf13 = gl_texture2DLod(_uuSuolo, vec2_ctor(((sf12.x * 0.5) + 0.75), (sf12.y + 0.5)), 0.0);
(sf11 *= (1.0 - (sf13.w * smoothstep(0.349999994, 0.899999976, ((sf13.x + _uuSuoloDove.z) - sef4.y)))));
}
}
if ((sf02 > 0.0))
{
(sf11 *= (1.0 - (smoothstep(0.180000007, 0.620000005, (sf02 + ((sf0b.y - 0.5) * 0.349999994))) * (0.980000019 - ((0.159999996 * sf08) * sf0b.w)))));
}
if ((_uuMateria.z < 0.0))
{
(seee = sf11);
return;
}
(sef0 = lerp(sef0, (float3(0.800000012, 0.829999983, 0.879999995) * (0.930000007 + (0.140000001 * sf0b.y))), (sf11 * 0.970000029)));
(seee = (-sf11));
(sf01 = sf11);
(sef1 = lerp(sef1, 0.930000007, sf11));
(sef2 *= (1.0 - sf11));
(sef3 = normalize(lerp(sef3, mul(transpose(_uviewMatrix), vec4_ctor(normalize((sef5 + vec3_ctor(((sf0b.x - 0.5) + (sf04.x * 2.20000005)), 0.899999976, ((sf0b.z - 0.5) + (sf04.y * 2.20000005))))), 0.0)).xyz, (sf11 * 0.550000012))));
}
bool s1262 = (sf03 > 0.00999999978);
if (s1262)
{
(s1262 = (_uuMateria.z >= 0.0));
}
if (s1262)
{
float4 sf14 = f_texture2D(_uuPolvere, (sef4.xz * 5.30000019));
float sf15 = (smoothstep(0.300000012, 0.600000024, (sf03 + ((sf14.y - 0.5) * 0.699999988))) * 0.899999976);
(sef0 = lerp((sef0 * (1.0 - (0.200000003 * sf03))), float3(0.779999971, 0.810000002, 0.860000014), sf15));
(sef1 = lerp(sef1, 0.899999976, sf15));
}
bool s1263 = (_uuMateria.y > 0.0);
if (s1263)
{
(s1263 = (_uuSuoloDove.w > 0.0));
}
if (s1263)
{
float2 sf16 = ((sef4.xz - _uuSuoloDove.xy) / _uuSuoloDove.w);
float sf17 = (1.0 - smoothstep(0.419999987, 0.49000001, max(abs(sf16.x), abs(sf16.y))));
if ((sf17 > 0.0))
{
float4 sf18 = gl_texture2DLod(_uuSuolo, vec2_ctor(((sf16.x * 0.5) + 0.25), (sf16.y + 0.5)), 0.0);
float sf19 = ((sef4.y - _uuSuoloDove.z) - sf18.x);
bool s1264 = (sf19 < 2.20000005);
if (s1264)
{
(s1264 = (sf19 > -3.0));
}
if (s1264)
{
float3 sf1a = normalize(vec3_ctor(sf18.y, 1.0, sf18.z));
float sf1b = smoothstep(0.699999988, 0.899999976, abs(sef5.y));
float2 s1265 = {0, 0};
if ((sf1b > 0.5))
{
(s1265 = (sef4.xz * 0.600000024));
}
else
{
(s1265 = vec2_ctor((sef4.x + sef4.z), ((sef4.y * 1.70000005) + (sef4.x * 0.400000006))));
}
float2 sf1c = s1265;
float4 sf1d = f_texture2D(_uuPolvere, (sf1c * 0.430000007));
float4 sf1e = f_texture2D(_uuPolvere, (sf1c * 2.70000005));
float sf1f = max(0.0, dot(sef5.xz, float2(-0.800000012, 0.600000024)));
float sf20 = ((((0.0350000001 + ((0.150000006 * sf1d.x) * sf1d.x)) + ((0.200000003 * sf1f) * sf1d.z)) * (1.0 + (0.600000024 * (sf1e.y - 0.5)))) * (1.0 - (0.720000029 * sf1b)));
float sf21 = ((((1.0 - sf02) * sf17) * _uuMateria.y) * (1.0 - smoothstep((sf20 * lerp(0.300000012, 0.720000029, sf1b)), (sf20 * lerp(1.25, 1.12, sf1b)), (sf19 + ((sf1e.x - 0.5) * lerp(0.100000001, 0.0599999987, sf1b))))));
float sf22 = (((((sf17 * _uuMateria.y) * (1.0 - sf1b)) * smoothstep(0.660000026, 0.800000012, (sf1e.z + (0.119999997 * sf1f)))) * (1.0 - smoothstep(sf20, (sf20 + 0.200000003), sf19))) * 0.600000024);
float sf23 = (((sf17 * _uuMateria.y) * (1.0 - smoothstep(sf20, ((sf20 + 0.300000012) + (0.300000012 * sf1d.y)), sf19))) * 0.219999999);
(seb3 = (1.0 - (((sf17 * 0.419999987) * exp(((-max(sf19, 0.0)) / 0.319999993))) * (1.0 - (0.5 * max(0.0, sef5.y))))));
float sf24 = ((smoothstep(0.400000006, 0.550000012, min(sef0.x, min(sef0.y, sef0.z))) * smoothstep(0.660000026, 0.839999974, (sef0.x / max(sef0.z, 0.00999999978)))) * (1.0 - smoothstep(0.985000014, 1.0, (sef0.x / max(sef0.z, 0.00999999978)))));
(sf21 = (max(sf21, sf22) * (1.0 - sf24)));
(sf23 *= (1.0 - sf24));
(sef0 *= (1.0 - sf23));
(sef0 = lerp(sef0, lerp(float3(0.800000012, 0.810000002, 0.829999983), float3(0.800000012, 0.829999983, 0.879999995), sf1b), sf21));
(sef1 = lerp(sef1, 0.920000017, sf21));
(sef2 *= (1.0 - sf21));
float sf25 = ((smoothstep(0.5, 0.660000026, min(sef0.x, min(sef0.y, sef0.z))) * smoothstep(0.119999997, 0.300000012, ((sef0.x / max(sef0.z, 0.00999999978)) - 0.620000005))) * smoothstep(-0.100000001, 0.400000006, sef5.y));
float sf26 = max((sf21 * (0.349999994 + (0.5 * (1.0 - smoothstep(0.0, 0.100000001, sf19))))), ((sf17 * _uuMateria.y) * max((sf25 * (1.0 - smoothstep(0.0299999993, 0.550000012, sf19))), ((sf24 * 0.949999988) * (1.0 - smoothstep(0.0, 0.419999987, sf19))))));
(sef3 = normalize(lerp(sef3, mul(transpose(_uviewMatrix), vec4_ctor(sf1a, 0.0)).xyz, sf26)));
(sef0 = lerp(sef0, float3(0.762000024, 0.787999988, 0.833999991), max(0.0, (sf26 - sf21))));
(seb3 = lerp(seb3, lerp(0.800000012, 1.0, sf1b), max(sf26, (sf01 * step(0.300000012, sef5.y)))));
}
}
}
}
float3 f_getAmbientLightIrradiance(const float3 sf2b)
{
float3 sf2c = sf2b;
return sf2c;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 sf39, inout _sIncidentLight_0 sf3a)
{
(sf3a._ucolor = sf39._ucolor);
(sf3a._udirection = sf39._udirection);
(sf3a._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 sf3e, const float3 sf3f)
{
float sf40 = dot(sf3f, sf3e._udirection);
float sf41 = ((0.5 * sf40) + 0.5);
float3 sf42 = lerp(sf3e._ugroundColor, sf3e._uskyColor, sf41);
return sf42;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 sf44, const float3 sf45, const float sf46)
{
float sf47 = f_pow2(sf46);
float sf48 = ((2.0 * sf47) / (1.0 + sf47));
float sf49 = dot(sf45, sf44._udirection);
float sf4a = (0.5 * length(vec2_ctor(ddx(sf49), ddy(sf49))));
float sf4b = (f_pow2(sf48) * (1.0 - f_pow2(sf49)));
float sf4c = sqrt((f_pow2((sf49 + sf4a)) + sf4b));
float sf4d = sqrt((f_pow2((sf49 - sf4a)) + sf4b));
float sf4e = clamp(((sf49 / max((sf4c + sf4d), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(sf44._ugroundColor, sf44._uskyColor, sf4e) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 sf50, const float3 sf51, const float sf52)
{
float3 sf53 = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 sf54 = normalize(lerp(sf50, sf51, f_pow4(sf52)));
(sf53 += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], sf54, sf52));
return sf53;
}
float f_V_GGX_SmithCorrelated(const float sf64, const float sf65, const float sf66)
{
float sf67 = f_pow2(sf64);
float sf68 = (sf65 * sqrt((sf67 + ((1.0 - sf67) * f_pow2(sf66)))));
float sf69 = (sf66 * sqrt((sf67 + ((1.0 - sf67) * f_pow2(sf65)))));
return (0.5 / max((sf68 + sf69), 9.99999997e-07));
}
float f_D_GGX(const float sf6b, const float sf6c)
{
float sf6d = f_pow2(sf6b);
float sf6e = ((f_pow2(sf6c) * (sf6d - 1.0)) + 1.0);
return ((0.318309873 * sf6d) / f_pow2(sf6e));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 sf70, const float3 sf71, const float3 sf72, const _sPhysicalMaterial_0 sf73)
{
float3 sf74 = sf73._uspecularColorBlended;
float sf75 = sf73._uspecularF90;
float sf76 = max(sf73._uroughness, 0.0450000018);
float sf77 = f_pow2(sf76);
float3 sf78 = normalize((sf70 + sf71));
float sf79 = clamp(dot(sf72, sf70), 0.0, 1.0);
float sf7a = clamp(dot(sf72, sf71), 0.0, 1.0);
float sf7b = clamp(dot(sf72, sf78), 0.0, 1.0);
float sf7c = clamp(dot(sf71, sf78), 0.0, 1.0);
float3 sf7d = f_F_Schlick(sf74, sf75, sf7c);
float sf7e = f_V_GGX_SmithCorrelated(sf77, sf79, sf7a);
float sf7f = f_D_GGX(sf77, sf7b);
return (sf7d * (sf7e * sf7f));
}
void f_computeMultiscattering(const float2 sfb7, const float3 sfb8, const float sfb9, inout float3 sfba, inout float3 sfbb)
{
float3 sfbc = sfb8;
float3 sfbd = ((sfbc * sfb7.x) + (sfb9 * sfb7.y));
float sfbe = (sfb7.x + sfb7.y);
float sfbf = (1.0 - sfbe);
float3 sfc0 = (sfbc + ((1.0 - sfbc) * 0.0476190001));
float3 sfc1 = ((sfbd * sfc0) / (1.0 - (sfbf * sfc0)));
(sfba += sfbd);
(sfbb += (sfc1 * sfbf));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 sfc3, const float3 sfc4, const float3 sfc5, const float3 sfc6, const float3 sfc7, const _sPhysicalMaterial_0 sfc8, inout _sReflectedLight_0 sfc9)
{
float sfca = clamp(dot(sfc5, sfc3._udirection), 0.0, 1.0);
float3 sfcb = (sfca * sfc3._ucolor);
float3 sfcc = f_BRDF_GGX__sPhysicalMaterial_0(sfc3._udirection, sfc6, sfc5, sfc8);
(sfc9._udirectSpecular += ((sfcb * sfcc) * sfc8._umultiScatteringCompensation));
float3 sfcd = normalize((sfc3._udirection + sfc6));
float sfce = clamp(dot(sfc6, sfcd), 0.0, 1.0);
float3 sfcf = f_F_Schlick(sfc8._uspecularColor, sfc8._uspecularF90, sfce);
float3 sfd0 = f_BRDF_Lambert(sfc8._udiffuseContribution);
(sfc9._udirectDiffuse += ((sfcb * sfd0) * (1.0 - sfcf)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 sfd2, const float3 sfd3, const float3 sfd4, const float3 sfd5, const float3 sfd6, const _sPhysicalMaterial_0 sfd7, inout _sReflectedLight_0 sfd8)
{
float3 sfd9 = {0.0, 0.0, 0.0};
float3 sfda = {0.0, 0.0, 0.0};
f_computeMultiscattering(sfd7._udfg, sfd7._uspecularColor, sfd7._uspecularF90, sfd9, sfda);
float3 sfdb = ((sfd2 * f_BRDF_Lambert(sfd7._udiffuseContribution)) * ((1.0 - sfd9) - sfda));
(sfd8._uindirectDiffuse += sfdb);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 sfdd, const float3 sfde, const float3 sfdf, const float3 sfe0, const float3 sfe1, const float3 sfe2, const _sPhysicalMaterial_0 sfe3, inout _sReflectedLight_0 sfe4)
{
float3 sfe5 = {0.0, 0.0, 0.0};
float3 sfe6 = {0.0, 0.0, 0.0};
float3 sfe7 = {0.0, 0.0, 0.0};
float3 sfe8 = {0.0, 0.0, 0.0};
f_computeMultiscattering(sfe3._udfg, sfe3._uspecularColor, sfe3._uspecularF90, sfe5, sfe6);
f_computeMultiscattering(sfe3._udfg, sfe3._udiffuseColor, sfe3._uspecularF90, sfe7, sfe8);
float3 sfe9 = lerp(sfe5, sfe7, sfe3._umetalness);
float3 sfea = lerp(sfe6, sfe8, sfe3._umetalness);
float3 sfeb = (sfdd * (sfe9 + sfea));
(sfe4._uindirectSpecular += sfeb);
}
float f_getShadow_float4(const uint s1004, in float2 s1005, in float s1006, in float s1007, in float s1008, in float4 s1009)
{
float s100a = {1.0};
(s1009.xyz /= s1009.w);
(s1009.z += s1007);
bool s1268 = (s1009.x >= 0.0);
if (s1268)
{
(s1268 = (s1009.x <= 1.0));
}
bool s1267 = s1268;
if (s1267)
{
(s1267 = (s1009.y >= 0.0));
}
bool s1266 = s1267;
if (s1266)
{
(s1266 = (s1009.y <= 1.0));
}
bool s100b = s1266;
bool s1269 = s100b;
if (s1269)
{
(s1269 = (s1009.z <= 1.0));
}
bool s100c = s1269;
if (s100c)
{
float2 s100d = s1005;
float2 s100e = (s1009.xy * s100d);
float2 s100f = floor((s100e + 0.5));
float2 s1010 = ((s100e + 0.5) - s100f);
(s100f = ((s100f - 0.5) / s100d));
float2 s1011 = (3.0 - (2.0 * s1010));
float2 s1012 = (1.0 + (2.0 * s1010));
float2 s1013 = (((((2.0 - s1010) / s1011) - 1.0) / s100d) * s1008);
float2 s1014 = ((((s1010 / s1012) + 1.0) / s100d) * s1008);
(s100a = ((((((s1011.x * s1011.y) * gl_texture2D_comparisonLod(s1004, vec3_ctor((s100f + s1013), s1009.z), 0.0)) + ((s1012.x * s1011.y) * gl_texture2D_comparisonLod(s1004, vec3_ctor((s100f + vec2_ctor(s1014.x, s1013.y)), s1009.z), 0.0))) + ((s1011.x * s1012.y) * gl_texture2D_comparisonLod(s1004, vec3_ctor((s100f + vec2_ctor(s1013.x, s1014.y)), s1009.z), 0.0))) + ((s1012.x * s1012.y) * gl_texture2D_comparisonLod(s1004, vec3_ctor((s100f + s1014), s1009.z), 0.0))) / 16.0));
}
return lerp(1.0, s100a, s1006);
}
float3x3 f_getTangentFrame(in float3 s1016, in float3 s1017, in float2 s1018)
{
float3 s1019 = ddx(s1016);
float3 s101a = ddy(s1016);
float2 s101b = ddx(s1018);
float2 s101c = ddy(s1018);
float3 s101d = s1017;
float3 s101e = cross(s101a, s101d);
float3 s101f = cross(s101d, s1019);
float3 s1020 = ((s101e * s101b.x) + (s101f * s101c.x));
float3 s1021 = ((s101e * s101b.y) + (s101f * s101c.y));
float s1022 = max(dot(s1020, s1020), dot(s1021, s1021));
float s126a = {0};
if ((s1022 == 0.0))
{
(s126a = 0.0);
}
else
{
(s126a = rsqrt(s1022));
}
float s1023 = s126a;
return mat3_ctor((s1020 * s1023), (s1021 * s1023), s101d);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s1026 = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s1027 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s1028 = _uemissive;
{
float s1029 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s126b = {0};
if ((_uvDis >= 0.0))
{
(s126b = (s1029 > _uvDis));
}
else
{
(s126b = (s1029 < (-_uvDis)));
}
if (s126b)
{
discard;
}
if ((s1029 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s102a = int_ctor((_uvChi.z + 0.5));
int s102b = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s102a, s102b);
bool s102c = (s102b == 18);
if (s102c)
{
(s102b = 5);
}
float3 s102d = {0.5, 0.5, 0.5};
(sc95 = 0.0);
(sc94 = 0.75);
(sc96 = 1.0);
(sc97 = 0.0);
(sc99 = 0.0);
(sc98 = float3(0.5, 0.5, 1.0));
float s102e = length(_uvViewPosition);
float s102f = (1.0 - smoothstep(5.0, 11.0, s102e));
float2 s1030 = (_uvUvp * 1280.0);
if ((s102a < 12))
{
(sc98 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s102a))).xyz);
}
float s126c = {0};
if ((s102a == 11))
{
(s126c = 1.0);
}
else
{
(s126c = sc98.z);
}
(sc96 = s126c);
if ((s102a < 8))
{
float s1031 = max(smoothstep(0.340000004, 0.159999996, sc96), smoothstep(0.720000029, 0.920000017, length(((sc98.xy * 2.0) - 1.0))));
(sc96 = lerp(sc96, 0.720000029, s1031));
(sc98.xy = lerp(sc98.xy, float2(0.5, 0.5), s1031));
bool s126d = (_uvChi.x > 44.5);
if (s126d)
{
(s126d = (_uvChi.x < 49.5));
}
if (s126d)
{
(sc96 = 0.920000017);
(sc98 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s102a == 1))
{
(sc96 = max(sc96, 0.75));
(sc98.xy = lerp(sc98.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s126e = (s102b != 2);
if (s126e)
{
(s126e = (_uvCav > -5.0));
}
if (s126e)
{
(sc96 = lerp(sc96, 1.0, 0.5));
(sc98.xy = lerp(sc98.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s102b == 15))
{
(sc96 = lerp(sc96, 1.0, 0.850000024));
(sc98.xy = lerp(sc98.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s1270 = (s102a == 3);
if (s1270)
{
(s1270 = (f_grezza(54.0).w > 0.5));
}
bool s126f = s1270;
if (s126f)
{
(s126f = (_uvRest.y > 0.600000024));
}
bool s1032 = s126f;
if (s1032)
{
(sc98 = float3(0.5, 0.5, 1.0));
(sc96 = 1.0);
}
(sc93 = 0.0);
bool s1271 = (_uvChi.x > 44.5);
if (s1271)
{
(s1271 = (_uvChi.x < 46.5));
}
bool s1033 = s1271;
bool s1272 = (_uvCav > -5.0);
if (s1272)
{
(s1272 = (!s1033));
}
bool s1034 = s1272;
bool s1278 = ((!gl_FrontFacing) && s1034);
if (s1278)
{
(s1278 = (_uvCav < 1.04999995));
}
bool s1277 = s1278;
if (s1277)
{
(s1277 = (s102a < 3));
}
bool s1276 = s1277;
if (s1276)
{
(s1276 = (abs(_uvRest.x) > 0.129999995));
}
bool s1275 = s1276;
if (s1275)
{
(s1275 = (abs(_uvRest.x) < 0.519999981));
}
bool s1274 = s1275;
if (s1274)
{
(s1274 = (_uvRest.y < 1.45000005));
}
bool s1273 = s1274;
if (s1273)
{
(s1273 = (_uvRest.y > 0.970000029));
}
if (s1273)
{
discard;
}
if ((s102a == 13))
{
float s1035 = floor((_uvUvp.x * 8.0));
float s1036 = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s1037 = (_uvUvp.y * 2000.0);
float s1038 = abs((s1036 - 0.5));
float4 s1039 = f_tinta(0.0);
float4 s103a = f_tinta(1.0);
float4 s103b = f_tinta(2.0);
float3 s103c = lerp(s1039.xyz, s103a.xyz, step(1.31799996, _uvRest.y));
float s103d = max((fwidth(s1037) * exp2(_uuScarto)), 0.00100000005);
(sc93 = 1.0);
if ((s1035 < 0.5))
{
float s103e = smoothstep(0.135000005, 0.125, s1038);
float s103f = (smoothstep(0.170000002, 0.155000001, s1038) * (1.0 - s103e));
float s1040 = ((smoothstep(0.0299999993, 0.0199999996, abs((s1038 - 0.330000013))) * step(0.379999995, frac((s1037 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s103d)));
float s1041 = frac(((s1037 / 2.5999999) + (step(0.5, s1036) * 0.5)));
float s1042 = (smoothstep(0.119999997, 0.239999995, s1041) * smoothstep(0.879999995, 0.75999999, s1041));
float s1043 = (1.0 - smoothstep(0.699999988, 1.60000002, s103d));
(s102d = (s103c * 0.959999979));
(s102d = lerp(s102d, (s103b.xyz * 0.550000012), s103f));
(s102d = lerp(s102d, lerp((s103b.xyz * 0.620000005), (s103b.xyz * lerp(0.280000001, 1.14999998, s1042)), s1043), s103e));
(s102d *= (1.0 + (0.5 * s1040)));
(sc96 = (1.0 - (0.550000012 * s103f)));
(sc99 = (((((s103e * s1042) * s1043) * 0.000600000028) - (s1040 * 0.000199999995)) * s102f));
(sc94 = lerp(0.819999993, 0.419999987, s103e));
(sc93 = (1.0 - s103e));
}
else
{
if ((s1035 < 1.5))
{
(s102d = lerp(s103b.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(sc94 = 0.360000014);
(sc95 = 0.550000012);
(sc93 = 0.0);
}
else
{
if ((s1035 >= 3.0))
{
(s102d = f_tessutoCucito(_uvUvp, s1039.xyz, s103a.xyz, s103b.xyz, sc99, sc94));
(sc99 *= s102f);
}
else
{
(s102d = (s103c * 0.800000012));
float s1044 = ((smoothstep(0.0179999992, 0.00999999978, abs((s1038 - 0.400000006))) * step(0.379999995, frac((s1037 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s103d)));
(s102d *= (1.0 + (0.699999988 * s1044)));
(sc99 = (((-s1044) * 0.000199999995) * s102f));
(sc94 = 0.800000012);
}
}
}
}
else
{
if ((s102b == 8))
{
float4 s1045 = f_grezza(55.0);
float4 s1046 = f_grezza(56.0);
float3 s1047 = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s1045.x * 4.0) + 0.5)))).xyz;
bool s1279 = (_uvUvp.x > 0.200000003);
if (s1279)
{
(s1279 = (_uvUvp.y > 0.870000005));
}
bool s1049 = s1279;
bool s127b = (!s1049);
if (s127b)
{
(s127b = (_uvUvp.y > 0.61500001));
}
bool s127a = s127b;
if (s127a)
{
(s127a = (_uvRest.y > 1.54999995));
}
bool s104a = s127a;
float4 s104b = f_tinta(0.0);
if (s1049)
{
(s102d = f_irideGente(s1047, f_lin_float4(f_grezza(57.0)), _uvUvp, s102e, _uvCav));
(sc94 = 0.159999996);
(sc98.xy = float2(0.5, 0.5));
}
else
{
if (s104a)
{
(s102d = (s1047 * float3(0.779999971, 0.74000001, 0.699999988)));
(sc94 = 0.360000014);
(sc96 = 0.550000012);
}
else
{
(s1047 = lerp(float3(0.5, 0.223000005, 0.134000003), s1047, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s104c = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s1326 = ((s104c.x - 0.0480000004) / 0.0240000002);
float s1327 = ((s104c.y - 1.64600003) / 0.0219999999);
float s1328 = (s104c.x / 0.0179999992);
float s1329 = ((s104c.y - 1.648) / 0.0170000009);
float s104d = ((exp(((-(s1326 * s1326)) - (s1327 * s1327))) + ((0.899999976 * exp(((-(s1328 * s1328)) - (s1329 * s1329)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s104c.x)) * step(abs((s104c.y - 1.66499996)), 0.0399999991)));
(s102d = ((s1047 * s104b.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s102d = lerp(s102d, (s102d * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s104d, 0.0, 1.0) * s1046.y) * 0.550000012)));
{
float s104e = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s104f = (smoothstep(1.70000005, 1.73500001, s104c.y) * s104e);
float s1050 = (smoothstep(1.625, 1.60000002, s104c.y) * s104e);
float s132a = ((s104c.x - 0.0340000018) / 0.0160000008);
float s132b = ((s104c.y - 1.67200005) / 0.00800000038);
float s1051 = (exp(((-(s132a * s132a)) - (s132b * s132b))) * s104e);
float s1052 = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s102d *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s104f) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s1050)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s1051)) * (1.0 + (s1052 * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s1053 = f_tinta(5.0).xyz;
float3 s1054 = f_tinta(10.0).xyz;
float s1055 = {0.0};
float s1056 = {0.0};
float s1057 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s1058 = f_grezza(58.0);
float3 s1059 = _uvRest;
float s105a = (1.0 + (0.239999995 * s1058.y));
(s1059.y = (1.54999995 + (((s1059.y + (0.0500000007 * s1058.y)) - 1.54999995) / s105a)));
(s1059.xz /= s105a);
(s1059.y = (1.65999997 + ((s1059.y - 1.65999997) / (1.0 - (0.0350000001 * s1058.x)))));
(s1059.x /= (1.0 - (0.0450000018 * s1058.x)));
float s105b = abs(degrees(atan_emu(s1059.x, (s1059.z - 0.00800000038))));
float s105c = f_attaccatura(s105b, s1046.z);
float s105d = ((f_onde(vec2_ctor((s105b * 1.89999998), (s1059.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s105b * 5.0), (s1059.y * 160.0))) * 0.00600000005));
float s105e = (((s1059.y - s105c) + s105d) - 0.00800000038);
float s105f = ((smoothstep(-0.00400000019, 0.00999999978, s105e) * s1046.x) * (1.0 - (s1058.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s1059.y - (s105d * 2.0))))), smoothstep(68.0, 58.0, s105b)))));
float s1060 = f_caso(floor((_uvUvp * 1500.0)));
(s105f *= lerp(lerp(0.349999994, 1.0, s1060), 1.0, smoothstep(0.449999988, 0.899999976, s1046.x)));
(s102d = lerp(s102d, (lerp(s1053, s102d, (0.300000012 * s1058.w)) * lerp((0.579999983 + (0.360000014 * s1057)), 0.800000012, s1058.w)), clamp(s105f, 0.0, 0.970000029)));
(s1055 = s105f);
(sc96 *= (1.0 - (0.200000003 * s105f)));
}
float3 s1061 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s1062 = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, ((fwidth(_uvUvp.x) * exp2(_uuScarto)) * 2600.0))));
float s1063 = clamp(((max((s1061.y * s1045.y), (s1061.z * s1045.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s1062))), 0.0, 0.920000017);
(s102d = lerp(s102d, lerp((s1054 * (0.699999988 + (0.400000006 * s1062))), (s102d * 0.5), 0.180000007), s1063));
bool s127c = (f_grezza(58.0).x > 0.100000001);
if (s127c)
{
(s127c = (_uvRest.z > 0.0500000007));
}
if (s127c)
{
float4 s1064 = f_grezza(58.0);
float s1065 = (1.0 + (0.239999995 * s1064.y));
float s1066 = (1.65999997 + (((1.54999995 + (((_uvRest.y + (0.0500000007 * s1064.y)) - 1.54999995) / s1065)) - 1.65999997) / (1.0 - (0.0350000001 * s1064.x))));
float s1067 = ((abs(_uvRest.x) / s1065) / (1.0 - (0.0450000018 * s1064.x)));
float s1068 = ((1.69550002 + (0.00879999995 * sin((clamp(((s1067 - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s1067)));
float s1069 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s1067))));
float s106a = (((smoothstep(s1069, (s1069 * 0.25), abs((s1066 - s1068))) * smoothstep(0.0115, 0.0199999996, s1067)) * smoothstep(0.0595000014, 0.0500000007, s1067)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s1067 * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s102d = lerp(s102d, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s106a * 0.720000029)));
}
{
float s106b = ((f_grezza(58.0).x * (1.0 - step(0.00999999978, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s106b > 0.5))
{
float2 s106c = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s106d = ((_uvUvp.y * 1024.0) > 413.0);
float s127d = {0};
if (s106d)
{
(s127d = 18.5);
}
else
{
(s127d = 16.5);
}
float s106e = (s127d * sqrt(max(0.0, (1.0 - pow((s106c.x / 50.0), 2.20000005)))));
float s106f = (smoothstep(1.20000005, -1.20000005, (s106c.y - s106e)) * step(s106c.x, 50.0));
float s1070 = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s1071 = (s106f * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s1070 * 91.0), 2.0))));
float3 s127e = {0, 0, 0};
if ((s1070 < 0.400000006))
{
(s127e = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s127f = {0, 0, 0};
if ((s1070 < 0.699999988))
{
(s127f = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s127f = float3(0.980000019, 0.660000026, 0.600000024));
}
(s127e = s127f);
}
float3 s1072 = s127e;
(s102d *= lerp(float3(1.0, 1.0, 1.0), s1072, s1071));
(s1056 = s106f);
}
}
(sc94 = lerp(0.5, 0.720000029, s1063));
(sc94 = lerp(sc94, 0.300000012, s1056));
(sc94 = lerp(sc94, 0.860000014, clamp(s1055, 0.0, 1.0)));
float s132c = (s104c.x / 0.0299999993);
(sc94 -= ((0.100000001 * exp((-(s132c * s132c)))) * step(1.62, s104c.y)));
float2 s1073 = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(sc98.xy += ((s1073 * s1045.w) * 1.5));
(sc99 = (((s1057 * 0.000119999997) + ((s1063 * s1057) * 0.000600000028)) * s102f));
(s102d = lerp(s102d, (s102d * float3(0.899999976, 0.819999993, 0.800000012)), (s1045.w * 0.300000012)));
{
float2 s1074 = (_uvUvp * 1450.0);
float s1075 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(s1074.x) * exp2(_uuScarto)), (fwidth(s1074.y) * exp2(_uuScarto)))));
if ((s1075 > 0.00999999978))
{
float2 s1076 = floor(s1074);
float2 s1077 = ((frac(s1074) - 0.5) - ((vec2_ctor(f_caso(s1076), f_caso((s1076 + 5.0))) - 0.5) * 0.600000024));
float s132d = ((s104c.x - 0.0199999996) / 0.0299999993);
float s132e = ((s104c.y - 1.65499997) / 0.0350000001);
float s1078 = ((smoothstep(0.340000004, 0.0500000007, length(s1077)) * (0.349999994 + (0.649999976 * f_caso((s1076 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s132d * s132d)) - (s132e * s132e)))));
float s1079 = f_onde((_uvUvp * 210.0));
(sc99 -= (((s1078 * 5.99999985e-05) * s1075) * (1.0 - s1063)));
(s102d *= (1.0 - ((s1078 * 0.129999995) * s1075)));
(sc94 += ((0.0799999982 * s1078) * s1075));
(s102d *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s1079 - 0.5) * 1.20000005) * s1075)));
}
}
if ((s102e < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s1045.w, s102e, sc99, sc94, sc96);
}
}
}
}
else
{
bool s1280 = (s102b == 7);
if ((!s1280))
{
(s1280 = (s102b == 9));
}
if (s1280)
{
float3 s107a = f_tinta(0.0).xyz;
if ((s102b == 9))
{
(s102d = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
(s102d = ((lerp(s102d, float3(0.5, 0.223000005, 0.134000003), smoothstep(0.0520000011, 0.0120000001, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))))) * s107a) * float3(1.85000002, 2.9000001, 3.5999999)));
(sc94 = 0.550000012);
}
else
{
(sc98 = float3(0.5, 0.5, 1.0));
(sc96 = 1.0);
(s102d = ((float3(0.5, 0.223000005, 0.134000003) * s107a) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s102d, s102e);
}
}
else
{
if ((s102a == 12))
{
float4 s107b = f_tinta(0.0);
float4 s107c = f_tinta(1.0);
float4 s107d = f_tinta(2.0);
float s107e = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s107f = ((_uvUvp.y * 2.0) - 1.0);
float s1080 = max((fwidth(s107e) * exp2(_uuScarto)), 0.00999999978);
float s1081 = max((fwidth(s107f) * exp2(_uuScarto)), 0.00100000005);
float s1082 = (1.0 - smoothstep(0.600000024, 2.20000005, s1080));
(sc98 = float3(0.5, 0.5, 1.0));
(sc96 = 1.0);
float s1083 = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s1084 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s1085 = (smoothstep((0.0199999996 + s1081), (0.0199999996 - s1081), s107f) * smoothstep(9.0, 11.0, s107e));
float s1086 = (smoothstep((-9.0 - s1080), (-9.0 + s1080), s107e) * smoothstep((9.0 + s1080), (9.0 - s1080), s107e));
(s102d = (s107b.xyz * (0.860000014 + (0.219999999 * s1083))));
(sc94 = 0.720000029);
(sc99 = (((s1084 - 0.5) * 0.000199999995) * s1082));
float s1087 = (step(0.5, frac((s107e * 0.550000012))) * (1.0 - s1085));
(s102d *= (1.0 - ((0.0700000003 * s1087) * s1082)));
float s1088 = smoothstep(0.0500000007, 0.349999994, s107f);
float s1089 = ((s1088 * smoothstep(76.0, 80.0, s107e)) * smoothstep(102.0, 98.0, s107e));
float s108a = (abs((frac(((s107e - 104.0) / 11.5)) - 0.5)) * 11.5);
float s108b = ((s1088 * smoothstep(104.0, 106.0, s107e)) * smoothstep(1.60000002, 0.200000003, s108a));
(sc99 -= ((s108b * 0.0013) * s1082));
(s102d *= (1.0 - ((0.400000006 * s108b) * s1082)));
(sc96 *= (1.0 - ((0.300000012 * s108b) * s1082)));
float s108c = min(min(abs((s107e - 78.0)), abs((s107e - 100.0))), abs((s107e - 40.0)));
float s108d = (s1088 * smoothstep(1.5, 0.200000003, s108c));
(sc99 += (((s1089 * 0.00120000006) * s1082) - ((s108d * 0.00100000005) * s1082)));
(s102d = lerp(s102d, (s107c.xyz * (0.899999976 + (0.200000003 * s1083))), (s1089 * 0.850000024)));
(s102d *= (1.0 - ((0.349999994 * s108d) * s1082)));
(s102d = lerp(s102d, (s107c.xyz * ((0.620000005 + (0.300000012 * s1083)) + (0.180000007 * s1084))), s1085));
(sc94 = lerp(sc94, 0.550000012, s1085));
(sc99 += ((s1085 * (((s1084 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s107e * 0.550000012) + (3.0 * s1083)))) * smoothstep(12.0, 40.0, s107e)))) * s1082));
float s108e = (smoothstep(0.100000001, 0.0199999996, abs((s107f - 0.0199999996))) * smoothstep(12.0, 16.0, s107e));
(sc99 -= ((s108e * 0.000899999985) * s1082));
(s102d *= (1.0 - ((0.400000006 * s108e) * s1082)));
float s108f = ((smoothstep(0.0500000007, 0.0, abs((abs((s107f - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s107e / 3.4000001)))) * smoothstep(12.0, 16.0, s107e));
(s102d = lerp(s102d, ((s102d * 1.60000002) + 0.0500000007), ((s108f * 0.5) * s1082)));
(s102d = lerp(s102d, (s107d.xyz * (0.850000024 + (0.200000003 * s1084))), s1086));
(sc99 += ((s1086 * 0.00139999995) * s1082));
if ((s107e < -9.0))
{
float s1090 = sin((s107e * 1.70000005));
(sc99 += ((s1090 * 0.000500000024) * s1082));
(s102d *= (0.860000014 + ((0.100000001 * s1090) * s1082)));
}
float s1091 = ((smoothstep(0.620000005, 0.949999988, ((f_onde(vec2_ctor((s107e * 0.219999999), ((s107f * 3.5) + (_uvRest.z * 90.0)))) * 0.550000012) + (s1084 * 0.449999988))) * s1088) * 0.550000012);
(s102d = lerp(s102d, float3(0.819999993, 0.870000005, 0.930000007), ((s1091 * smoothstep(60.0, 110.0, s107e)) * 0.5)));
}
else
{
if ((s102b == 10))
{
float4 s1092 = f_tinta(0.0);
(s102d = s1092.xyz);
(sc94 = s1092.w);
float s1093 = (_uvChi.x - 30.0);
float s1094 = _uvRest.y;
float s1095 = ((_uvUvp.y - 0.5) * 40.0);
float s1096 = ((fwidth((_uvUvp.x * 1000.0)) * exp2(_uuScarto)) + (fwidth((_uvRest.y * 1000.0)) * exp2(_uuScarto)));
float s1097 = (1.0 - smoothstep(0.5, 1.60000002, s1096));
bool s1098 = (f_tinta((-s1093)).w > 0.5);
(sc98 = float3(0.5, 0.5, 1.0));
(sc96 = clamp((0.620000005 + (s1094 * 3.20000005)), 0.5, 1.0));
float s1099 = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s109a = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s109b = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s1094 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s1094 * 83.0))) * 0.349999994));
float2 s109c = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s109d = ((s109c.x * 0.246999994) + (s109c.y * 0.968999982));
float s109e = ((s109c.x * 0.968999982) - (s109c.y * 0.246999994));
float s109f = (max((fwidth(s109d) * exp2(_uuScarto)), (fwidth(s1094) * exp2(_uuScarto))) * 1000.0);
float s10a0 = (1.0 - smoothstep(0.5, 1.60000002, s109f));
if ((s1093 > 3.5))
{
(sc95 = 0.899999976);
(sc94 = (0.300000012 + (0.180000007 * s1099)));
}
else
{
if ((s1093 > 2.5))
{
(sc94 = 0.819999993);
(s102d *= (0.800000012 + (0.400000006 * s1099)));
(s102d += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s109b)) * step(s1094, 0.0599999987)));
(sc99 = ((s109a * 0.000300000014) * s1097));
}
else
{
bool s1281 = s1098;
if (s1281)
{
(s1281 = (s1093 < 1.5));
}
if (s1281)
{
float s10a1 = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s132f = ((s10a1 - 0.0920000002) / 0.0299999993);
float s10a2 = ((exp((-(s132f * s132f))) * smoothstep(0.0549999997, 0.0850000009, s1094)) * smoothstep(0.135000005, 0.100000001, s1094));
float s10a3 = sin(((s10a1 * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(sc99 = ((((s109a - 0.5) * 0.000500000024) + ((s10a2 * s10a3) * 0.00100000005)) * s1097));
(s102d *= ((0.800000012 + (0.25999999 * s1099)) + (0.159999996 * s109a)));
(s102d *= (1.0 - ((0.219999999 * s10a2) * smoothstep(0.200000003, -0.899999976, s10a3))));
float s10a4 = ((smoothstep(0.5, 0.779999971, s109b) * max(smoothstep(0.135000005, 0.165000007, s10a1), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s1094));
(s102d = lerp(s102d, ((s102d * 1.45000005) + 0.0350000001), (s10a4 * 0.699999988)));
(sc94 += ((0.100000001 * s109a) + (0.119999997 * s10a4)));
if ((s1093 > 0.5))
{
(sc94 = 0.850000024);
(sc99 += ((0.00079999998 * s1097) * s109a));
}
else
{
float s10a5 = ((((s109d - 0.145999998) + ((s109e * s109e) * 9.0)) + ((s1094 - 0.0700000003) * 0.349999994)) * 1000.0);
float s10a6 = (((s109d - 0.061999999) + ((s1094 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s10a5) < abs(s1095)))
{
(s1095 = s10a5);
}
bool s1282 = (abs(s109e) > 0.0240000002);
if (s1282)
{
(s1282 = (abs(s10a6) < abs(s1095)));
}
if (s1282)
{
(s1095 = s10a6);
}
(sc99 += (((smoothstep(-0.600000024, 0.400000006, s10a5) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s10a6) * step(0.0240000002, abs(s109e))) * 0.000600000028)) * s10a0));
(s1097 = max(s1097, s10a0));
float s10a7 = abs((abs(s1095) - 2.20000005));
float s1283 = {0};
if ((abs((s1095 - s10a5)) < 0.00999999978))
{
(s1283 = (s109e * 1000.0));
}
else
{
float s1284 = {0};
if ((abs((s1095 - s10a6)) < 0.00999999978))
{
(s1284 = (s1094 * 1200.0));
}
else
{
(s1284 = (_uvUvp.x * 1000.0));
}
(s1283 = s1284);
}
float s10a8 = (smoothstep(0.75, 0.25, s10a7) * step(0.340000004, frac((s1283 / 3.79999995))));
(sc99 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s1095))) * s1097));
(sc99 += ((0.000500000024 * s10a8) * s1097));
(s102d *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s1095))) * s1097)));
(s102d = lerp(s102d, ((s102d * 1.89999998) + 0.0599999987), ((s10a8 * 0.75) * s1097)));
}
}
else
{
if ((s1093 > 1.5))
{
float s1285 = {0};
if (s1098)
{
(s1285 = 0.800000012);
}
else
{
(s1285 = 0.360000014);
}
(sc94 = s1285);
if (s1098)
{
(s102d *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(sc94 = (s1092.w + (0.100000001 * s1099)));
(s102d *= (0.930000007 + (0.100000001 * s1099)));
if ((s1093 < 0.5))
{
(sc99 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s109e - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s1094)) * s10a0));
}
int s10a9 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s1287 = (s10a9 >= 0);
if (s1287)
{
(s1287 = (s109e > 0.0));
}
bool s1286 = s1287;
if (s1286)
{
(s1286 = (s1094 < 0.109999999));
}
if (s1286)
{
float s1288 = {0};
if ((_uvRest.x > 0.0))
{
(s1288 = -0.0120000001);
}
else
{
(s1288 = 0.0120000001);
}
float2 s10aa = f_scritta_int(s10a9, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s109d), s1094), vec2_ctor(s1288, 0.0469999984), 0.0900000036);
float s10ab = smoothstep(0.25, 0.75, max(s10aa.x, s10aa.y));
float3 s1289 = {0, 0, 0};
if ((dot(s1092.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s1289 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s1289 = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s102d = lerp(s102d, s1289, s10ab));
}
float s10ac = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s1094));
(s102d = lerp(s102d, ((s102d * 0.699999988) + 0.159999996), ((s10ac * 0.5) * s1097)));
(sc94 += ((0.25 * s10ac) * s1097));
}
}
}
}
float s10ad = max(s109f, ((fwidth(s109e) * exp2(_uuScarto)) * 1000.0));
bool s128a = (!s1098);
if (s128a)
{
(s128a = (s102f > 0.00100000005));
}
if (s128a)
{
float s10ae = (s102f * (1.0 - smoothstep(0.540000021, 1.64999998, s10ad)));
float s10af = (s102f * (1.0 - smoothstep(1.70000005, 5.19999981, s10ad)));
float s10b0 = ((s109a - 0.5) * s10ae);
float s10b1 = (s1099 - 0.5);
bool s10b2 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s1093 < 1.5))
{
float s10b3 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s102f);
float s10b4 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s1094 - 0.0260000005))));
float s10b5 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s1094 - 0.119999997) - (0.0419999994 * s109d)))));
float s10b6 = (max(s10b4, s10b5) * s10af);
float s10b7 = max(s10b3, (0.560000002 * s10b6));
(sc96 *= (1.0 - (0.560000002 * s10b7)));
float s10b8 = max(smoothstep(0.103, 0.158000007, s109d), (1.0 - smoothstep(-0.108000003, -0.075000003, s109d)));
float s10b9 = max(s10b8, smoothstep(0.0250000004, 0.0460000001, abs(s109e)));
float s10ba = ((s10b9 * (1.0 - smoothstep(0.0359999985, 0.0900000036, s1094))) * smoothstep(0.319999993, 0.680000007, s109b));
float s10bb = abs((frac(((((270.0 * s1094) + (15.0 * s109d)) + (7.0 * abs(s109e))) + (0.189999998 * s10b1))) - 0.5));
float s10bc = (((1.0 - smoothstep(0.0149999997, 0.140000001, s10bb)) * s10ba) * s10ae);
float3 s10bd = (s102d * ((0.949999988 + (0.0719999969 * s10b1)) + (0.0520000011 * s10b0)));
(s10bd = lerp(s10bd, vec3_ctor(dot(s102d, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s102d = (lerp(s102d, s10bd, s102f) * (1.0 - (0.379999995 * s10b7))));
(s102d = lerp(s102d, ((s102d * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s10bc * 0.709999979)));
float s128b = {0};
if ((s1093 < 0.5))
{
(s128b = 0.540000021);
}
else
{
(s128b = 0.610000014);
}
float s10be = ((s128b + (0.0900000036 * s10b1)) + (0.0949999988 * s10b0));
float s10bf = max(0.0, ((sc94 - s1092.w) - (0.100000001 * s1099)));
(sc94 = lerp(sc94, (((s10be + (0.104999997 * s10ba)) + (0.100000001 * s10b7)) + s10bf), s102f));
(sc99 += (((0.00013 * s10b0) - (0.000220000002 * s10bc)) - (0.000349999988 * s10b6)));
}
else
{
if ((s1093 > 3.5))
{
float s10c0 = abs((frac((((590.0 * s1094) + (34.0 * s109d)) - (0.0799999982 * s10b1))) - 0.5));
float s10c1 = ((0.25 - s10c0) * s10ae);
float s128c = {0};
if (s10b2)
{
(s128c = 0.419999987);
}
else
{
(s128c = 0.219999999);
}
float3 s10c2 = lerp(s102d, float3(0.460000008, 0.50999999, 0.560000002), s128c);
(s102d = (lerp(s102d, s10c2, s102f) * ((1.0 + (0.219999999 * s10c1)) + (0.0549999997 * s10b0))));
(sc95 = lerp(sc95, 0.75999999, s102f));
(sc94 = lerp(sc94, ((0.414999992 + (0.140000001 * s10c1)) + (0.0799999982 * s10b0)), s102f));
(sc99 += (s10c1 * 0.000150000007));
}
else
{
if ((s1093 > 2.5))
{
float s10c3 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s1094));
float s10c4 = smoothstep(0.0260000005, 0.0520000011, abs((s109d - 0.0109999999)));
float s10c5 = abs((frac(((56.0 * s109d) + (8.0 * abs(s109e)))) - 0.5));
float s10c6 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s10c5)) * s10c3) * s10c4) * s10af);
float s10c7 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s1094)) * s10c4) * s102f);
(s102d *= ((1.0 - (0.379999995 * s10c6)) + (0.100000001 * s10b0)));
(s102d += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s10c7));
(sc96 *= (1.0 - (0.340000004 * s10c6)));
float s128d = {0};
if (s10b2)
{
(s128d = 0.74000001);
}
else
{
(s128d = 0.860000014);
}
(sc94 = lerp(sc94, ((s128d + (0.0500000007 * s10b0)) - (0.119999997 * s10c6)), s102f));
(sc99 += ((0.000230000005 * s10b0) - (0.000850000011 * s10c6)));
}
else
{
float s10c8 = ((0.25 - abs((frac(((242.0 * s1094) + (15.0 * s109e))) - 0.5))) * s10ae);
(s102d *= ((1.0 + (0.180000007 * s10c8)) + (0.0649999976 * s10b0)));
(sc94 = lerp(sc94, ((0.50999999 + (0.0649999976 * s10b1)) + (0.115000002 * s10c8)), s102f));
(sc99 += (0.000300000014 * s10c8));
}
}
}
}
float s10c9 = (smoothstep(0.0520000011, 0.00400000019, (s1094 + (0.0299999993 * (s109b - 0.5)))) * smoothstep(0.5, 0.720000029, (s109b + (0.119999997 * s109a))));
(s102d = lerp(s102d, float3(0.800000012, 0.850000024, 0.910000026), (s10c9 * 0.850000024)));
(sc94 = lerp(sc94, 0.800000012, s10c9));
(sc99 += ((s10c9 * 0.00139999995) * s10a0));
if (s1098)
{
(s102d *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s1094))));
}
}
else
{
if ((s102b == 20))
{
float s10ca = (_uvUvp.x * 32.0);
float s10cb = floor(s10ca);
float s10cc = clamp(((frac(s10ca) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s10cd = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s10ce = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s10cf = (_uvChi.x - (s10ce * 5.0));
float3 s10d0 = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s10ce * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s10d0 = max(s10d0, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s128e = (s10cf > 0.5);
if (s128e)
{
(s128e = (s10cf < 1.5));
}
if (s128e)
{
(s102d = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s10cc * 22.0)))))));
(sc94 = 0.800000012);
}
else
{
float s10d1 = step(1.5, s10ce);
float s10d2 = floor((s10cb / 8.0));
float s128f = {0};
if ((s10d2 < 0.5))
{
(s128f = 5.0);
}
else
{
float s1290 = {0};
if ((s10d2 < 1.5))
{
(s1290 = 12.0);
}
else
{
float s1291 = {0};
if ((s10d2 < 2.5))
{
(s1291 = 34.0);
}
else
{
(s1291 = 64.0);
}
(s1290 = s1291);
}
(s128f = s1290);
}
float s10d3 = s128f;
float s10d4 = step(1.5, s10d2);
float s10d5 = ((s10cc * s10d3) + (((s10cc * (1.0 - s10cc)) * s10d3) * ((0.135000005 * sin((((s10cd * (7.0 + (s10d1 * 2.0))) + s10cb) + (2.5999999 * s10cc)))) + ((s10d4 * 0.0500000007) * sin((((s10cd * 13.0) + (s10cc * 9.0)) + (s10cb * 2.0)))))));
float s10d6 = floor(s10d5);
float s10d7 = f_caso(vec2_ctor((s10d6 + 0.5), (s10cb + 0.5)));
float s10d8 = f_caso(vec2_ctor(((s10cb * 3.0) + 1.5), (s10d6 + 7.5)));
float s10d9 = max((fwidth(s10d5) * exp2(_uuScarto)), 0.00100000005);
float s10da = f_caso(vec2_ctor((floor((s10d5 / 5.0)) + 0.5), (s10cb + 9.5)));
float s10db = step(floor((_uvUvp.y * 16.0)), 0.5);
float s10dc = (s102f * (1.0 - smoothstep(0.5, 1.39999998, s10d9)));
if ((s10ce == 2.0))
{
float s10dd = (s102f * (1.0 - s10dc));
(s10d7 = lerp(s10d7, (0.349999994 + (0.300000012 * frac((s10cb * 0.617999971)))), (0.730000019 * s10dd)));
(s10d8 = lerp(s10d8, 0.5, (0.519999981 * s10dd)));
}
if ((s102e < 14.0))
{
float s10de = max((fwidth(s10cd) * exp2(_uuScarto)), 0.00400000019);
float s10df = smoothstep(lerp(0.550000012, 0.219999999, s10db), 1.0, s10cd);
float s10e0 = smoothstep(0.289999992, 0.50999999, abs((s10cc - 0.5)));
float s1292 = {0};
if ((s10d1 > 0.5))
{
(s1292 = (0.460000008 + (0.540000021 * s10d7)));
}
else
{
(s1292 = (0.660000026 + (0.340000004 * s10d7)));
}
float s10e1 = (clamp((((lerp(s1292, (1.0 - (0.460000008 * ((0.349999994 * s10d7) + (0.649999976 * s10da)))), s10d4) - s10cd) / s10de) + 0.5), 0.0, 1.0) * clamp((((s10cd - (lerp(lerp(0.159999996, 0.0700000003, s10db), 0.300000012, ((step(1.5, s10ce) * step(s10ce, 2.5)) * step(0.5, s10d2))) * s10d8)) / s10de) + 0.5), 0.0, 1.0));
float s1293 = {0};
if ((s10d2 < 0.5))
{
(s1293 = 0.620000005);
}
else
{
float s1294 = {0};
bool s1295 = (s10ce > 1.5);
if (s1295)
{
(s1295 = (s10ce < 2.5));
}
if (s1295)
{
(s1294 = 0.340000004);
}
else
{
(s1294 = 0.540000021);
}
(s1293 = s1294);
}
float s10e2 = (s1293 - ((lerp(0.460000008, 0.219999999, (step(1.5, s10ce) * step(s10ce, 2.5))) * max(max(s10df, (s10e0 * smoothstep(0.119999997, 0.5, s10cd))), ((s10d4 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s10cd)))) * (0.349999994 + lerp(s10d8, ((s10da * 0.600000024) + (s10d8 * 0.600000024)), s10d4))));
float s10e3 = (((s10e2 - abs((frac(s10d5) - 0.5))) / s10d9) + 0.5);
(s10e1 *= lerp(lerp(1.0, min(1.0, (2.0 * s10e2)), s102f), clamp(s10e3, 0.0, 1.0), s10dc));
if ((s10e1 < 0.119999997))
{
discard;
}
(se86 = smoothstep(0.119999997, 0.75, s10e1));
}
float s1296 = {0};
bool s1297 = (s10ce > 1.5);
if (s1297)
{
(s1297 = (s10ce < 2.5));
}
if (s1297)
{
(s1296 = 0.720000029);
}
else
{
float s1298 = {0};
if ((s10d2 < 0.5))
{
(s1298 = 0.74000001);
}
else
{
(s1298 = 0.360000014);
}
(s1296 = s1298);
}
float s1299 = {0};
if ((s10cf > 2.5))
{
(s1299 = 1.20000005);
}
else
{
float s129a = {0};
if ((s10cf > 1.5))
{
(s129a = 0.720000029);
}
else
{
(s129a = 1.0);
}
(s1299 = s129a);
}
float s1330 = (abs((frac(s10d5) - 0.5)) * 2.0);
(s102d = ((((((s10d0 * lerp(lerp(s1296, 0.899999976, s10db), 1.0, smoothstep(0.0, 0.419999987, s10cd))) * lerp(1.0, (0.620000005 + (0.75999999 * s10d7)), (0.25 + (0.75 * s10dc)))) * lerp(1.0, (0.74000001 + (0.519999981 * s10da)), (s10d4 * (0.400000006 + (0.600000024 * s102f))))) * (1.0 - ((0.300000012 * s10dc) * (s1330 * s1330)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s10d5 * 0.449999988) * 11.0) / s10d3) + s10cb), (s10cd * 9.0)))))) * s1299));
(s102d += ((s10d0 * 0.100000001) * smoothstep(0.550000012, 1.0, s10cd)));
float s129b = {0};
bool s129c = (s10cf > 1.5);
if (s129c)
{
(s129c = (s10cf < 2.5));
}
if (s129c)
{
(s129b = 0.449999988);
}
else
{
(s129b = 1.0);
}
(se85 = ((s129b * smoothstep(0.0199999996, 0.300000012, s10cd)) * (0.600000024 + (0.800000012 * s10d7))));
(sc94 = 0.680000007);
{
float s10e4 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s10e4 > 0.00999999978))
{
float s129d = {0};
bool s129e = (s10ce > 1.5);
if (s129e)
{
(s129e = (s10ce < 2.5));
}
if (s129e)
{
(s129d = 1.0);
}
else
{
(s129d = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s10e5 = ((s129d * s10e4) * smoothstep(0.300000012, 0.949999988, ((s10cd + (0.5 * (s10d7 - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s102d = lerp(s102d, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s10e5)));
(se85 *= (1.0 - s10e5));
}
}
(sc96 = lerp(lerp(0.449999988, 0.949999988, s10db), 1.0, smoothstep(0.0, 0.5, s10cd)));
float3 s10e6 = f_fibraCapelli(s10cc, s10cd, s10cb, s10dc, s10d1, s10d3);
(s102d *= (s10e6.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s10cd)), s102f)));
if ((s10ce == 2.0))
{
float s10e7 = smoothstep(0.200000003, 0.699999988, dot(s10d0, float3(0.213, 0.714999974, 0.0719999969)));
float s10e8 = max(s102d.x, max(s102d.y, s102d.z));
float s10e9 = smoothstep(0.0199999996, 0.300000012, s10cd);
float s10ea = smoothstep(0.579999983, 0.980000019, s10cd);
(s102d *= lerp(1.0, ((0.779999971 + (0.219999999 * s10e9)) / (1.0 + (0.670000017 * max(0.0, (s10e8 - 0.400000006))))), s102f));
(se85 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s10e7) * (1.0 - (0.419999987 * s10ea))), s102f));
(sc94 += (0.0799999982 * s102f));
(se86 *= lerp(1.0, ((0.600000024 + (0.400000006 * s10e9)) * (1.0 - (0.319999993 * s10ea))), s102f));
}
bool s129f = (s10cf > 3.5);
if (s129f)
{
(s129f = (s10ce == 1.0));
}
if (s129f)
{
(s102d *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s10cd)));
(sc94 = 0.75999999);
(se85 *= 0.25999999);
}
(se83 = vec3_ctor(((frac(s10d5) - 0.5) + s10e6.y), ((s10d7 - 0.5) + s10e6.z), s10dc));
}
}
else
{
if ((s102b == 6))
{
float3 s10eb = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s10ec = f_tinta(0.0);
float s10ed = ((s10eb.y * 0.949999988) + ((s10eb.x - 0.5) * 1.5));
bool s12a0 = (s102e < 14.0);
if (s12a0)
{
(s12a0 = (s10ed < 0.340000004));
}
if (s12a0)
{
discard;
}
{
float s10ee = f_grezza(56.0).w;
bool s12a1 = (s10ee > 0.200000003);
if (s12a1)
{
(s12a1 = (s10ee < 0.5));
}
if (s12a1)
{
float s12a2 = {0};
if ((s10ee > 0.349999994))
{
(s12a2 = 1.24000001);
}
else
{
(s12a2 = 1.0);
}
float s10ef = s12a2;
float s10f0 = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s10ef));
if ((abs((_uvRest.y - s10f0)) < (0.0329999998 * s10ef)))
{
discard;
}
}
bool s12a3 = (s10ee > 0.5);
if (s12a3)
{
float s12a4 = {0};
if ((s10ee > 0.899999976))
{
(s12a4 = 1.64999998);
}
else
{
(s12a4 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s12a3 = (_uvRest.y > s12a4));
}
if (s12a3)
{
discard;
}
}
{
float s10f1 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s10f2 = ((f_onde(vec2_ctor((s10f1 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s10f1 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s10eb.x = lerp(s10eb.x, clamp(((s10eb.x * 0.550000012) + (s10f2 * 0.550000012)), 0.0, 1.0), s102f));
}
(s102d = ((s10ec.xyz * ((0.200000003 + ((1.54999995 * s10eb.x) * s10eb.x)) + (0.150000006 * s10eb.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(sc94 = lerp(0.620000005, 0.460000008, s10eb.x));
(sc97 = 0.349999994);
(sc99 = ((s10eb.x * 0.00219999999) * s102f));
(sc96 *= (0.449999988 + (0.550000012 * s10eb.x)));
}
else
{
float3 s10f3 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s102a, 7)))).xyz;
float4 s10f4 = f_tinta(0.0);
if (s102c)
{
float3 s10f5 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s10f4 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s10f6 = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s10f4.xyz = lerp(s10f4.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s10f5 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s10f6)), smoothstep(1.04999995, 0.850000024, (length(((s10f5 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s10f6)))));
(s10f4.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s10f5 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s102d = s10f4.xyz);
(sc94 = s10f4.w);
bool s10f7 = (s102a < 6);
bool s12a5 = s1034;
if (s12a5)
{
(s12a5 = (s102a < 2));
}
if (s12a5)
{
(s10f3.y = 0.0);
}
float s12a6 = {0};
if ((s102b == 15))
{
(s12a6 = 0.620000005);
}
else
{
(s12a6 = 1.0);
}
(sc93 = s12a6);
float4 s10f8 = f_tinta(1.0);
float4 s10f9 = f_tinta(2.0);
float4 s10fa = f_tinta(3.0);
if ((s102b == 2))
{
bool s12a7 = (s102a == 2);
if (s12a7)
{
(s12a7 = (_uvUvp.y > 0.644999981));
}
bool s10fb = s12a7;
float s10fc = abs(_uvRest.x);
float2 s12a8 = {0, 0};
if ((s102a == 2))
{
float2 s12a9 = {0, 0};
if (s10fb)
{
(s12a9 = vec2_ctor((atan_emu((((s10fc + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), ((_uvRest.y - s10fc) * 7.5999999)));
}
else
{
(s12a9 = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s12a8 = s12a9);
}
else
{
(s12a8 = (_uvRest.xy * 11.0));
}
float2 s10fd = s12a8;
float2 s10fe = frac(s10fd);
float2 s10ff = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s10fe) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s10fe));
float2 s1100 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s10fe) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s10fe));
float s1101 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s1030.x + s1030.y) * 0.219999999))))), s102f);
(s102d = lerp(s102d, s10f8.xyz, ((0.5 * s10ff.x) * s1101)));
(s102d = lerp(s102d, s10f8.xyz, ((0.5 * s10ff.y) * (1.79999995 - s1101))));
(s102d = lerp(s102d, s10f9.xyz, (0.600000024 * max(s1100.x, s1100.y))));
}
else
{
if ((s102b == 3))
{
bool s12aa = (s102a == 2);
if (s12aa)
{
(s12aa = (_uvUvp.y > 0.644999981));
}
bool s1102 = s12aa;
float s1103 = abs(_uvRest.x);
float s1104 = ((((s1103 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s12ab = {0};
if (s1102)
{
(s12ab = (1.42999995 - s1104));
}
else
{
(s12ab = _uvRest.y);
}
float s1105 = s12ab;
float s1106 = (atan_emu((((s1103 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s1104 * 0.149000004))) * 0.636600018);
float s1107 = step(abs((s1105 - 1.34000003)), 0.0549999997);
float s1108 = (step(abs((s1105 - 1.26199996)), 0.00999999978) + step(abs((s1105 - 1.41799998)), 0.00999999978));
float s12ac = {0};
if (s1102)
{
(s12ac = (s1106 + 0.5));
}
else
{
(s12ac = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s1109 = vec2_ctor(s12ac, (((s1105 - 1.34000003) / 0.109999999) + 0.5));
float s110a = (s1107 * f_norve(s1109));
(s110a = max(s110a, (s1108 * step(0.5, frac(((s1109.x * 6.0) + (step(0.5, frac((s1105 * 100.0))) * 0.5)))))));
float s12ad = {0};
if (s1102)
{
(s12ad = (s1106 * 3.0));
}
else
{
(s12ad = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s110b = (((1.0 - s1107) * step(length((frac(vec2_ctor(s12ad, (s1105 * 24.0))) - 0.5)), 0.109999999)) * step(s1105, 1.24000001));
(s102d = lerp(s102d, s10f8.xyz, clamp((s110a + s110b), 0.0, 1.0)));
(s102d = lerp(s102d, s10f9.xyz, (s1108 * (1.0 - s110a))));
}
else
{
if ((s102b == 4))
{
float s110c = (_uvRest.y + (_uvRest.x * 0.550000012));
float s110d = frac(((s110c * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s12ae = {0, 0, 0};
if ((s110d < 0.300000012))
{
(s12ae = s10f4.xyz);
}
else
{
float3 s12af = {0, 0, 0};
if ((s110d < 0.5))
{
(s12af = s10f8.xyz);
}
else
{
float3 s12b0 = {0, 0, 0};
if ((s110d < 0.620000005))
{
(s12b0 = s10f9.xyz);
}
else
{
float3 s12b1 = {0, 0, 0};
if ((s110d < 0.800000012))
{
(s12b1 = s10fa.xyz);
}
else
{
(s12b1 = s10f4.xyz);
}
(s12b0 = s12b1);
}
(s12af = s12b0);
}
(s12ae = s12af);
}
(s102d = s12ae);
float s110e = (step(0.800000012, s110d) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s102d = lerp(s102d, s10f9.xyz, s110e));
}
else
{
if ((s102b == 12))
{
float2 s110f = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s1110 = floor(s110f);
float2 s1111 = ((frac(s110f) - 0.5) - ((vec2_ctor(f_caso(s1110), f_caso((s1110 + 9.0))) - 0.5) * 0.5));
float s1112 = length(s1111);
float s1113 = atan_emu(s1111.y, s1111.x);
float s1114 = smoothstep(0.0199999996, -0.0199999996, ((s1112 - 0.200000003) - (0.0599999987 * cos((s1113 * 5.0)))));
(s102d = lerp(s102d, s10f9.xyz, (s1114 * 0.899999976)));
(s102d = lerp(s102d, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s1112)));
}
else
{
if ((s102b == 13))
{
float2 s1115 = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s1116 = ((f_onde(s1115) * 0.699999988) + (f_onde((s1115 * 2.29999995)) * 0.300000012));
(s102d = lerp(s102d, s10f8.xyz, smoothstep(0.5, 0.519999981, s1116)));
}
else
{
if ((s102b == 14))
{
float2 s1117 = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s1118 = floor(s1117);
float2 s1119 = (frac(s1117) - 0.5);
float s111a = length((s1119 + ((vec2_ctor(f_caso(s1118), f_caso((s1118 + 3.0))) - 0.5) * 0.400000006)));
(s102d = lerp(s102d, s10f8.xyz, ((smoothstep(0.400000006, 0.340000004, s111a) * smoothstep(0.159999996, 0.219999999, s111a)) * step(0.25, (f_caso((s1118 + 5.0)) + (0.300000012 * sin((atan_emu(s1119.y, s1119.x) * 3.0))))))));
(s102d = lerp(s102d, ((s10f9.xyz * 0.600000024) + (s102d * 0.300000012)), smoothstep(0.200000003, 0.140000001, s111a)));
}
else
{
if ((s102b == 16))
{
(s102d = lerp(s102d, s10f8.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s12b2 = s10f7;
if (s12b2)
{
(s12b2 = (s102b != 5));
}
if (s12b2)
{
bool s111b = (s102a == 5);
bool s111c = (s102a == 2);
bool s12b6 = (!s111c);
if (s12b6)
{
(s12b6 = (!s111b));
}
bool s12b5 = s12b6;
if (s12b5)
{
(s12b5 = (s102b != 4));
}
bool s12b4 = s12b5;
if (s12b4)
{
(s12b4 = (s102b != 13));
}
bool s12b3 = s12b4;
if (s12b3)
{
(s12b3 = (s102b != 14));
}
if (s12b3)
{
(s102d = lerp(s102d, s10f8.xyz, smoothstep(0.400000006, 0.600000024, s10f3.x)));
}
if (s111b)
{
(se84 = f_dirndl(s102d, s10f8.xyz, s10fa.xyz, s102f));
if ((_uvRest.y > 0.99000001))
{
(sc98.xy = lerp(sc98.xy, float2(0.5, 0.5), 0.800000012));
(sc96 = lerp(sc96, 1.0, 0.699999988));
}
}
else
{
if ((!s111c))
{
(s102d = lerp(s102d, s10f9.xyz, smoothstep(0.400000006, 0.600000024, s10f3.y)));
}
}
bool s12b9 = s111c;
if (s12b9)
{
(s12b9 = (s10fa.w > 0.0199999996));
}
bool s12b8 = s12b9;
if (s12b8)
{
(s12b8 = (_uvRest.y < 1.53999996));
}
bool s12b7 = s12b8;
if (s12b7)
{
(s12b7 = (abs(_uvRest.x) < 0.170000002));
}
if (s12b7)
{
float s111d = abs(_uvRest.x);
float s12ba = {0};
if ((_uvRest.z > 0.0))
{
(s12ba = 0.0879999995);
}
else
{
(s12ba = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s111e = s12ba;
float s111f = max((fwidth(s111d) * exp2(_uuScarto)), 0.00039999999);
float s1120 = smoothstep((0.0175000001 + s111f), (0.0175000001 - s111f), abs((s111d - s111e)));
float s1121 = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s1120 = max(s1120, (smoothstep((0.0189999994 + s1121), (0.0189999994 - s1121), abs((_uvRest.y - 1.28499997))) * step(s111d, 0.0879999995))));
}
float s1122 = (((smoothstep(0.0144999996, 0.0135000004, abs((s111d - s111e))) * smoothstep(0.0115, 0.0125000002, abs((s111d - s111e)))) * s102f) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s102d = lerp(s102d, ((s10fa.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s1122))), s1120));
(sc94 = lerp(sc94, 0.5, s1120));
(sc99 += (s1120 * 0.00159999996));
}
else
{
bool s12bc = s111c;
if (s12bc)
{
(s12bc = (s102b == 2));
}
bool s12bb = s12bc;
if (s12bb)
{
(s12bb = (s10f3.y > 0.5));
}
if (s12bb)
{
(s102d *= 0.800000012);
}
}
bool s12bd = (s102a == 1);
if (s12bd)
{
(s12bd = (s10f3.z > 0.5));
}
if (s12bd)
{
(s102d = (s10f8.xyz * 0.699999988));
}
}
bool s12bf = (s102b == 1);
if ((!s12bf))
{
(s12bf = (s102b == 3));
}
bool s12be = s12bf;
if ((!s12be))
{
bool s12c2 = (s102a == 7);
if (s12c2)
{
(s12c2 = (s102b == 0));
}
bool s12c1 = s12c2;
if (s12c1)
{
(s12c1 = (_uvChi.x > 34.5));
}
bool s12c0 = s12c1;
if (s12c0)
{
(s12c0 = (_uvChi.x < 39.5));
}
(s12be = s12c0);
}
if (s12be)
{
float2 s1123 = (s1030 * float2(0.200000003, 0.239999995));
float s1124 = abs((frac(s1123.x) - 0.5));
float s1125 = (sqrt(max(0.0, (0.25 - (s1124 * s1124)))) * (0.699999988 + (0.300000012 * sin(((s1123.y + (s1124 * 1.39999998)) * 6.28299999)))));
(sc99 = (((s1125 * 0.00159999996) * s102f) * step(float_ctor_int(s102a), 6.0)));
(s102d *= lerp(1.0, (0.720000029 + (0.620000005 * s1125)), s102f));
(sc94 = 0.920000017);
(sc97 = 0.550000012);
}
else
{
if ((s102b == 5))
{
float s1126 = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s1127 = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s102a < 6))
{
(s102d = lerp(s102d, s10f8.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s102a), 2.0))));
}
(s102d *= lerp(0.949999988, ((0.5 + (0.550000012 * s1126)) + (0.349999994 * s1127)), ((s102f * 0.600000024) + 0.400000006)));
(sc99 = (((s1126 * 0.00200000009) + (s1127 * 0.00300000003)) * s102f));
(sc94 = 0.970000029);
(sc97 = 1.0);
(sc98.xy = lerp(sc98.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s102b == 11))
{
float s1128 = ((f_onde((s1030 * 0.159999996)) * 0.600000024) + (f_onde((s1030 * 0.449999988)) * 0.400000006));
(s102d *= (0.75 + (0.400000006 * s1128)));
(sc99 = ((s1128 * 0.000600000028) * s102f));
(sc94 = (0.620000005 + (0.200000003 * s1128)));
float s12c3 = {0};
if ((s102a == 4))
{
(s12c3 = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s12c3 = 0.0);
}
float s1129 = s12c3;
(s102d *= (1.0 + (0.0 * s1129)));
}
else
{
if ((s102b == 17))
{
(sc94 = 0.949999988);
(sc97 = 0.5);
float s112a = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s102d *= (0.879999995 + (0.200000003 * s112a)));
(sc99 = ((s112a * 0.00039999999) * s102f));
}
else
{
float4 s112b = f_grezza(59.0);
float s112c = {0};
float s112d = step(0.5, s112b.z);
float s112e = max((fwidth(s1030.x) * exp2(_uuScarto)), (fwidth(s1030.y) * exp2(_uuScarto)));
float s112f = (1.0 - smoothstep(0.280000001, 0.75, s112e));
float s1130 = (1.0 - smoothstep(1.20000005, 4.0, s112e));
float s1131 = f_onde((s1030 * 0.0350000001));
float s1132 = ((f_onde((s1030 * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s1030 * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s1133 = (1.0 - (abs(((f_onde(((s1030 * 0.061999999) + 3.0)) + (0.5 * f_onde((s1030 * 0.150000006)))) - 0.75)) * 1.60000002));
float s1134 = sin(((s1030.x + s1030.y) * 3.5999999));
float s1135 = max(smoothstep(0.419999987, 0.469999999, abs((frac((s1030.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s1030.y / 6.0)) - 0.5))));
if ((s102b == 15))
{
(sc99 = ((((0.000479999988 * s1133) * s1130) + (0.000300000014 * f_onde((s1030 * 0.219999999)))) * s102f));
(sc94 = (0.620000005 + (0.119999997 * (s1132 - 0.5))));
(sc97 = 0.119999997);
(s112c = (((0.899999976 + (0.159999996 * s1131)) * (1.0 + ((s1134 * 0.0700000003) * s112f))) * lerp(1.0, (0.899999976 + (0.200000003 * s1132)), s1130)));
}
else
{
(sc99 = ((((lerp((s1134 * 5.99999985e-05), (s1135 * 9.99999975e-05), s112d) * s112f) + ((lerp(0.000220000002, 0.000620000006, s112d) * s1133) * s1130)) + (0.000549999997 * f_onde((s1030 * float2(0.0500000007, 0.0340000018))))) * s102f));
(s112c = (((0.899999976 + (0.159999996 * s1131)) * lerp(1.0, (0.800000012 + (0.400000006 * s1132)), (s1130 * 0.800000012))) * (1.0 + (lerp((s1134 * 0.100000001), ((-s1135) * 0.129999995), s112d) * s112f))));
(sc94 = clamp((max(sc94, lerp(0.819999993, 0.699999988, s112d)) + (0.100000001 * (s1132 - 0.5))), 0.600000024, 0.949999988));
(sc97 = lerp(0.300000012, 0.100000001, s112d));
}
bool s12c5 = (s102a < 2);
if (s12c5)
{
(s12c5 = (_uvChi.x == 15.0));
}
bool s12c4 = s12c5;
if (s12c4)
{
bool s12c6 = (s102b == 0);
if ((!s12c6))
{
(s12c6 = (s102b == 15));
}
(s12c4 = s12c6);
}
if (s12c4)
{
f_giaccaNeve_int(s102d, s10f4.xyz, s10f8.xyz, s10fa.xyz, (int_ctor(((s112b.w * 255.0) + 0.5)) - 1), (s102b == 15), (s112d > 0.5), s112e, s102f, s1132, s1133, smoothstep(0.400000006, 0.600000024, s10f3.y));
}
(s102d *= s112c);
}
}
}
}
if (s102c)
{
float3 s1136 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s1137 = length(((s1136 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s1138 = length(((s1136 - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s1139 = max((abs((s1136.x - 0.00899999961)) / 0.00850000046), max((abs((s1136.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s1136.z) / 0.00100000005)));
bool s12c7 = (s1137 < 1.0);
if ((!s12c7))
{
(s12c7 = (s1138 < 1.0));
}
if (s12c7)
{
(s102d = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s12c8 = {0};
if ((s1137 < 1.0))
{
(s12c8 = 0.0599999987);
}
else
{
(s12c8 = 0.319999993);
}
(sc94 = s12c8);
(sc99 = 0.0);
(sc97 = 0.0);
}
else
{
if ((s1139 < 1.0))
{
(s102d = f_lin_float4(f_grezza(39.0)));
(sc94 = 0.300000012);
(sc99 = 0.0);
(sc97 = 0.0);
}
}
}
if ((s102a == 5))
{
(sc99 += se84);
}
bool s12c9 = s1033;
if (s12c9)
{
(s12c9 = (_uvCav > -5.0));
}
if (s12c9)
{
float s12ca = {0};
if ((_uvChi.x > 45.5))
{
(s12ca = 0.400000006);
}
else
{
(s12ca = 1.0);
}
float s113a = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s12ca, _uvCopre.z);
(sc96 *= lerp(0.349999994, 1.0, s113a));
(s102d *= lerp(0.550000012, 1.0, s113a));
}
bool s12cb = s1033;
if (s12cb)
{
(s12cb = (s102f > 0.00999999978));
}
if (s12cb)
{
(sc99 += f_cappuccio(s102d, (_uvChi.x - 45.0), (s102b == 15), s102f));
}
bool s12cf = (_uvChi.x >= 15.0);
if (s12cf)
{
(s12cf = (_uvChi.x <= 25.0));
}
bool s12ce = s12cf;
if ((!s12ce))
{
(s12ce = (_uvChi.x == 45.0));
}
bool s12cd = s12ce;
if (s12cd)
{
(s12cd = (s102a < 6));
}
bool s12cc = s12cd;
if (s12cc)
{
(s12cc = (s102b != 5));
}
if (s12cc)
{
float s12d0 = {0};
if ((_uvChi.x == 25.0))
{
(s12d0 = 0.850000024);
}
else
{
(s12d0 = 0.800000012);
}
float s113b = s12d0;
float s12d1 = {0};
if ((s102b == 15))
{
(s12d1 = 0.720000029);
}
else
{
(s12d1 = s113b);
}
(sc94 = max(sc94, s12d1));
}
if ((s102b == 19))
{
float3 s113c = (s10f9.xyz * (0.879999995 + (0.219999999 * f_onde((s1030 * 0.5)))));
float s113d = abs(_uvRest.x);
float s113e = _uvRest.y;
bool s12d2 = (s102a == 0);
if (s12d2)
{
(s12d2 = (_uvCav < 1.01999998));
}
if (s12d2)
{
bool s113f = (_uvUvp.y > 0.644999981);
bool s12d3 = (_uvRest.z > 0.0);
if (s12d3)
{
(s12d3 = (!s113f));
}
bool s1140 = s12d3;
float s1141 = ((((s113d - 0.209999993) * 0.694999993) - ((s113e - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s12d4 = {0};
if (s113f)
{
(s12d4 = (0.075000003 - s1141));
}
else
{
(s12d4 = -1.0);
}
float s1142 = s12d4;
float s12d5 = {0};
if (s113f)
{
(s12d5 = abs((s1141 - 0.204999998)));
}
else
{
(s12d5 = abs((s113e - 1.27499998)));
}
float s1143 = s12d5;
float s1144 = max((fwidth(s1142) * exp2(_uuScarto)), 0.000300000014);
float s1145 = max((fwidth(s1143) * exp2(_uuScarto)), 0.000300000014);
(s102d = lerp(s102d, (s10f8.xyz * (0.899999976 + (0.159999996 * f_onde((s1030 * 0.0350000001))))), smoothstep((-s1144), s1144, s1142)));
bool s12d6 = (!s113f);
if (s12d6)
{
(s12d6 = (s113e < 1.24000001));
}
if (s12d6)
{
float s1146 = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s102d = lerp(s102d, s10f8.xyz, (smoothstep(s1144, (-s1144), s1146) * step(0.100000001, s113d))));
}
(s102d = lerp(s102d, s113c, smoothstep((0.00319999992 + s1144), (0.00319999992 - s1144), abs(s1142))));
(sc99 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s1142))) * s102f));
(s102d = lerp(s102d, s113c, smoothstep((0.0199999996 + s1145), (0.0199999996 - s1145), s1143)));
float s1147 = smoothstep((0.00499999989 + s1145), (0.00499999989 - s1145), abs((s1143 - 0.0274999999)));
(s102d = lerp(s102d, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s1030.x + s1030.y) * 0.5)))))), s1147));
(sc94 = lerp(sc94, 0.340000004, s1147));
(sc93 *= (1.0 - s1147));
(sc97 *= (1.0 - s1147));
float s1148 = abs((s1143 - 0.0170000009));
float s1149 = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s1145), s1148));
float s114a = (1.0 - smoothstep(0.000699999975, 0.00300000003, s1145));
float s114b = ((s1149 * s114a) * step(0.370000005, frac((s1030.x / 3.79999995))));
(sc99 += (((0.000520000001 * s114b) - (0.000300000014 * s1149)) * s102f));
(s102d = ((s102d * (1.0 - ((0.319999993 * s1149) * s114a))) + (s114b * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s1140)
{
float2 s114c = vec2_ctor((s113d - 0.112000003), (s113e - 1.21200001));
float2 s114d = (abs(s114c) - float2(0.0460000001, 0.0209999997));
float2 s114e = (abs(vec2_ctor((s113d - 0.118000001), (s113e - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s114f = min(abs(max(s114d.x, s114d.y)), abs(max(s114e.x, s114e.y)));
float s1150 = min(max(s114d.x, s114d.y), max(s114e.x, s114e.y));
(s102d *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s114f))));
(sc99 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s1150)) * s102f));
(s102d = lerp(s102d, ((s102d * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s1150 + 0.00449999981))) * step(0.400000006, frac(((s1030.x + s1030.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max((fwidth(s1030.x) * exp2(_uuScarto)), (fwidth(s1030.y) * exp2(_uuScarto))))))));
float2 s1151 = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s1152 = max(abs(s1151.x), abs(s1151.y));
float s1153 = max((fwidth(s1151.x) * exp2(_uuScarto)), (fwidth(s1151.y) * exp2(_uuScarto)));
if ((s1152 < 1.10000002))
{
int s1154 = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s1155 = (s10f8.xyz * 0.600000024);
float s1156 = (((s1151.y - 0.620000005) + (abs(s1151.x) * 0.419999987)) / -0.340000004);
float s1157 = (((step(0.0, s1156) * step(s1156, float_ctor_int(s1154))) * step(abs(s1151.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s1156) - 0.419999987))));
(s1155 = lerp(s1155, float3(0.74000001, 0.75, 0.769999981), s1157));
(s1155 = lerp(s1155, s113c, smoothstep((0.860000014 - s1153), 0.860000014, s1152)));
(s102d = lerp(s102d, s1155, smoothstep((1.0 + s1153), (1.0 - s1153), s1152)));
(sc99 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s1152)) * s102f));
}
}
bool s12d7 = s113f;
if (s12d7)
{
(s12d7 = ((((s113d - 0.209999993) * 0.703000009) + ((s113e - 1.42799997) * 0.694999993)) > 0.0));
}
if (s12d7)
{
float2 s1158 = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s1141)), float2(0.0, -0.129999995), 0.519999981);
float s1159 = smoothstep(0.25, 0.75, s1158.x);
(s102d = lerp(s102d, float3(0.779999971, 0.790000021, 0.800000012), s1159));
(s102d = lerp(s102d, s113c, (smoothstep(0.25, 0.75, s1158.y) * (1.0 - s1159))));
}
}
else
{
bool s12d8 = (s102a == 3);
if (s12d8)
{
(s12d8 = (_uvCav < 1.01999998));
}
if (s12d8)
{
float s115a = abs((_uvRest.z + 0.0120000001));
float s115b = max((fwidth(s115a) * exp2(_uuScarto)), 0.000300000014);
float s115c = (smoothstep(0.0219999999, 0.0, (abs((s113e - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s102d = lerp(s102d, (s10f8.xyz * 0.800000012), (s115c * 0.800000012)));
(s102d = lerp(s102d, s113c, (smoothstep((0.0209999997 + s115b), (0.0209999997 - s115b), s115a) * step(0.129999995, s113d))));
}
}
}
bool s12db = (s102a == 0);
if ((!s12db))
{
(s12db = (s102a == 1));
}
bool s12da = s12db;
if ((!s12da))
{
(s12da = (s102a == 3));
}
bool s12d9 = s12da;
if (s12d9)
{
bool s12dd = (s102b == 0);
if ((!s12dd))
{
(s12dd = (s102b == 15));
}
bool s12dc = s12dd;
if ((!s12dc))
{
(s12dc = (s102b == 19));
}
(s12d9 = s12dc);
}
if (s12d9)
{
int4 s115d = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s115d.x > 0))
{
int s115e = (s115d.x - 1);
float2 s115f = {0.0, 0.0};
float s1160 = step(0.0, _uvRest.z);
float s1161 = abs(_uvRest.x);
if ((s102b != 19))
{
if ((s102a < 3))
{
float2 s12de = {0, 0};
if ((s1161 > 0.234999999))
{
(s12de = float2(0.0, 0.0));
}
else
{
float2 s12df = {0, 0};
if ((s1160 > 0.5))
{
(s12df = f_scritta_int(s115e, _uvRest.xy, float2(0.0860000029, 1.352), 0.135000005));
}
else
{
float2 s12e0 = {0, 0};
if ((s115d.y > 0))
{
float2 s12e1 = {0, 0};
if ((s115d.y > 2))
{
(s12e1 = float2(0.0, 1.36000001));
}
else
{
float2 s12e2 = {0, 0};
if ((s115d.y > 1))
{
(s12e2 = float2(0.0, 1.20500004));
}
else
{
(s12e2 = float2(0.0, 1.41499996));
}
(s12e1 = s12e2);
}
float s12e3 = {0};
if ((s115d.y > 2))
{
(s12e3 = 0.400000006);
}
else
{
(s12e3 = 0.239999995);
}
(s12e0 = f_scritta_int(s115e, vec2_ctor((-_uvRest.x), _uvRest.y), s12e1, s12e3));
}
else
{
(s12e0 = float2(0.0, 0.0));
}
(s12df = s12e0);
}
(s12de = s12df);
}
(s115f = s12de);
}
else
{
if ((s1160 > 0.5))
{
(s115f = f_scritta_int(s115e, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s102a == 0))
{
float2 s12e4 = {0, 0};
if ((s1161 > 0.234999999))
{
(s12e4 = float2(0.0, 0.0));
}
else
{
float2 s12e5 = {0, 0};
if ((s1160 > 0.5))
{
(s12e5 = f_scritta_int(s115e, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s12e5 = f_scritta_int(s115e, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s12e4 = s12e5);
}
(s115f = s12e4);
}
}
float s12e6 = {0};
if ((s102a < 2))
{
(s12e6 = smoothstep(0.400000006, 0.600000024, s10f3.x));
}
else
{
(s12e6 = 0.0);
}
float s1162 = dot(lerp(s10f4.xyz, s10f8.xyz, s12e6), float3(0.300000012, 0.550000012, 0.150000006));
float3 s12e7 = {0, 0, 0};
bool s12e8 = (s102b == 19);
if ((!s12e8))
{
(s12e8 = (s1162 < 0.219999999));
}
if (s12e8)
{
(s12e7 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s12e7 = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s1163 = s12e7;
float s1164 = smoothstep(0.25, 0.75, s115f.x);
(s102d = lerp(s102d, s1163, s1164));
float3 s12e9 = {0, 0, 0};
if ((s102b == 19))
{
(s12e9 = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s12e9 = s1163);
}
(s102d = lerp(s102d, s12e9, (smoothstep(0.25, 0.75, s115f.y) * (1.0 - s1164))));
(sc94 = lerp(sc94, 0.419999987, s1164));
(sc93 *= (1.0 - (0.649999976 * s1164)));
(sc99 += ((s1164 * 0.000300000014) * s102f));
}
}
if (s1034)
{
float s1165 = clamp(_uvCav, 0.0, 1.0);
float s1166 = clamp((-_uvCav), 0.0, 1.0);
float s1167 = dot(s102d, float3(0.300000012, 0.550000012, 0.150000006));
(s102d = lerp(s102d, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s1167), s102d, 1.03999996)) * 0.699999988), (s1165 * 0.75)));
(s102d = lerp(s102d, ((lerp(vec3_ctor(s1167), s102d, 0.860000014) * 1.13) + 0.00600000005), (s1166 * 0.699999988)));
(sc96 *= (1.0 - (0.449999988 * s1165)));
bool s12ea = (s102a == 0);
if ((!s12ea))
{
(s12ea = (s102a == 3));
}
if (s12ea)
{
float2 s12eb = {0, 0};
if ((s102a == 0))
{
(s12eb = float2(57.0, 1222.0));
}
else
{
(s12eb = float2(52.0, -99.0));
}
float2 s1168 = s12eb;
float s1169 = min(min(abs((s1030.y - s1168.x)), abs(((s1030.y - s1168.x) - 5.0))), min(abs((s1030.y - s1168.y)), abs(((s1030.y - s1168.y) + 5.0))));
float s116a = max((fwidth(s1030.y) * exp2(_uuScarto)), 0.00100000005);
float s116b = ((smoothstep((0.75 + (s116a * 0.5)), 0.349999994, s1169) * step(0.360000014, frac((s1030.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s116a, (fwidth(s1030.x) * exp2(_uuScarto))))));
(s102d = lerp(s102d, ((s102d * 1.5) + 0.0199999996), (s116b * 0.800000012)));
(sc99 -= ((smoothstep(2.4000001, 0.400000006, s1169) * 0.000349999988) * s102f));
}
if ((_uvCav > 1.04999995))
{
(s102d = lerp(s102d, ((lerp(vec3_ctor(s1167), s102d, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(sc94 = 0.699999988);
}
}
float s116c = (1.0 - smoothstep(20.0, 38.0, s102e));
bool s12ed = (s116c > 0.00999999978);
if (s12ed)
{
(s12ed = (s102a < 6));
}
bool s12ec = s12ed;
if (s12ec)
{
(s12ec = (s102b != 5));
}
if (s12ec)
{
float s12ee = {0};
if ((s102b == 15))
{
(s12ee = 1.79999995);
}
else
{
float s12ef = {0};
if ((s102a == 2))
{
(s12ef = 1.39999998);
}
else
{
(s12ef = 1.0);
}
(s12ee = s12ef);
}
float s116d = f_viva_int(s102a, s12ee);
(sc99 += (s116d * s116c));
float s116e = (clamp(((-s116d) * 170.0), 0.0, 1.0) * s116c);
(s102d *= (1.0 - (0.300000012 * s116e)));
(sc96 *= (1.0 - (0.400000006 * s116e)));
}
bool s12f0 = (s102a < 6);
if (s12f0)
{
(s12f0 = (s102a != 2));
}
if (s12f0)
{
float s116f = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s102d = lerp(s102d, ((s102d * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s116f * (0.349999994 + (0.400000006 * f_onde((s1030 * 0.0299999993)))))));
}
}
}
}
}
}
}
}
bool s12f6 = (_uvChi.x > 14.5);
if (s12f6)
{
(s12f6 = (_uvChi.x < 29.5));
}
bool s12f5 = s12f6;
if ((!s12f5))
{
bool s12f7 = (_uvChi.x > 44.5);
if (s12f7)
{
(s12f7 = (_uvChi.x < 49.5));
}
(s12f5 = s12f7);
}
bool s12f4 = s12f5;
if (s12f4)
{
(s12f4 = (sc95 < 0.100000001));
}
bool s12f3 = s12f4;
if (s12f3)
{
bool s12f9 = (s102a < 6);
if ((!s12f9))
{
(s12f9 = (s102a == 13));
}
bool s12f8 = s12f9;
if ((!s12f8))
{
(s12f8 = (s102a == 7));
}
(s12f3 = s12f8);
}
bool s12f2 = s12f3;
if (s12f2)
{
(s12f2 = (s102b != 5));
}
bool s12f1 = s12f2;
if (s12f1)
{
(s12f1 = (s102b != 20));
}
if (s12f1)
{
bool s12fa = (s102a == 3);
if ((!s12fa))
{
bool s12fb = (s102a == 13);
if (s12fb)
{
(s12fb = (_uvChi.x == 25.0));
}
(s12fa = s12fb);
}
bool s1170 = s12fa;
float s1171 = (1.0 - smoothstep(20.0, 38.0, s102e));
bool s12fc = s1170;
if (s12fc)
{
(s12fc = (!s1034));
}
if (s12fc)
{
float s1172 = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s1173 = vec2_ctor(((0.0879999995 + (0.0289999992 * s1172)) - abs(_uvRest.x)), _uvRest.z);
float s1174 = (0.238999993 + (0.0670000017 * clamp((((s1173.x / (length(s1173) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s1175 = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00079999998);
(s102d = lerp(s102d, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s1174 + s1175), (s1174 - s1175), _uvRest.y) * smoothstep((0.152999997 - s1175), (0.152999997 + s1175), _uvRest.y))));
}
bool s12fd = (s1171 > 0.00999999978);
if (s12fd)
{
bool s12fe = s1170;
if ((!s12fe))
{
bool s1300 = (s102a < 2);
if (s1300)
{
(s1300 = (s102b == 0));
}
bool s12ff = s1300;
if (s12ff)
{
(s12ff = (!s1034));
}
(s12fe = s12ff);
}
(s12fd = s12fe);
}
if (s12fd)
{
float s1301 = {0};
if (s1170)
{
float s1302 = {0};
if (s1034)
{
(s1302 = 0.159999996);
}
else
{
float s1303 = {0};
if ((s102a == 13))
{
(s1303 = 0.75);
}
else
{
(s1303 = 1.0);
}
(s1302 = s1303);
}
(s1301 = (f_cadeCalzone(_uvRest) * s1302));
}
else
{
(s1301 = f_cadeGiacca(_uvRest));
}
float s1176 = (s1301 * s1171);
float s1177 = clamp(((-s1176) * 200.0), 0.0, 1.0);
(sc99 += s1176);
(s102d *= ((1.0 - (0.340000004 * s1177)) + (0.100000001 * clamp((s1176 * 300.0), 0.0, 1.0))));
(sc96 *= (1.0 - (0.349999994 * s1177)));
}
bool s1304 = s1034;
if (s1304)
{
(s1304 = (_uvCav < 1.01999998));
}
if (s1304)
{
float s1178 = max(s102d.x, max(s102d.y, s102d.z));
float s1179 = (1.0 - smoothstep(0.0399999991, 0.25999999, s1178));
(s102d = ((s102d * (1.0 + ((0.899999976 * s1179) * max(0.0, (-_uvCav))))) + ((s1179 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(sc97 = lerp(sc97, max(sc97, 0.550000012), s1179));
}
if (s1032)
{
f_elastico(s102d);
}
(s102d = f_telaVera(s102d));
}
bool s1305 = (s102b >= 7);
if (s1305)
{
(s1305 = (s102b <= 9));
}
if (s1305)
{
(s102d = lerp(s102d, vec3_ctor(dot(s102d, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s1307 = (_uvBianca > 0.00999999978);
if (s1307)
{
bool s1308 = (s102b >= 7);
if (s1308)
{
(s1308 = (s102b <= 9));
}
(s1307 = (!s1308));
}
bool s1306 = s1307;
if (s1306)
{
bool s1309 = (_uvCopre.x > 0.5);
if (s1309)
{
bool s130a = (s102b == 20);
if ((!s130a))
{
(s130a = (s102b == 6));
}
(s1309 = s130a);
}
(s1306 = (!s1309));
}
if (s1306)
{
float3 s117a = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s117b = dot(normalize(_uvNormal), s117a);
float s117c = smoothstep(0.119999997, 0.879999995, s117b);
float s117d = (1.0 - smoothstep(10.0, 34.0, s102e));
float3 s130b = {0, 0, 0};
bool s130c = (_uvChi.x > 44.5);
if (s130c)
{
(s130c = (_uvChi.x < 49.5));
}
if (s130c)
{
(s130b = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s130b = _uvRest);
}
float3 s117e = s130b;
float s117f = f_grumi(((s117e * 30.0) + (_uvChi.y * 7.0)));
float s1180 = f_grumi(((s117e * 85.0) + 3.0));
float s130d = {0};
if ((s117d > 0.00999999978))
{
(s130d = f_grumi((s117e * 420.0)));
}
else
{
(s130d = 0.5);
}
float s1181 = s130d;
float s1182 = ((((_uvBianca * 1.54999995) * s117c) - 0.159999996) - (0.800000012 * ((s117f * 0.579999983) + (s1180 * 0.419999987))));
float s1183 = smoothstep(-0.0120000001, 0.0850000009, s1182);
float s130e = {0};
if ((s117d < 0.00999999978))
{
(s130e = 0.0);
}
else
{
(s130e = ((max(f_fiocco(((s117e * 95.0) + (s1180 * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s117b))), (0.800000012 * f_fiocco(((s117e * 170.0) + s117f), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s117b))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s117d));
}
float s1184 = s130e;
(s1183 = max(s1183, (s1184 * 0.899999976)));
if ((s102b == 20))
{
(s1183 *= 0.75);
}
(s102d = lerp(s102d, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s1181))), (s1183 * 0.970000029)));
(sc99 = lerp(sc99, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s1182)) + ((0.00109999999 * s1180) * step(0.0, s1182))) + (s1184 * 0.000899999985)) + (s1181 * 0.000250000012)) * s117d), s1183));
(sc98 = lerp(sc98, float3(0.5, 0.5, 1.0), s1183));
(sc94 = lerp(sc94, 0.860000014, s1183));
(sc96 = lerp(sc96, 1.0, s1183));
(sc97 *= (1.0 - s1183));
(sc95 *= (1.0 - s1183));
}
(s102d *= lerp(1.0, sc96, 0.349999994));
(s1026.xyz = s102d);
(s1026.w = se86);
float s1185 = clamp(sc94, 0.0500000007, 1.0);
float s1186 = sc95;
float s130f = {0};
if (gl_FrontFacing)
{
(s130f = 1.0);
}
else
{
(s130f = -1.0);
}
float s1187 = s130f;
float3 s1188 = normalize(_uvNormal);
(s1188 *= s1187);
float3 s1189 = s1188;
{
float2 s118a = ((sc98.xy * 2.0) - 1.0);
float3x3 s118b = f_getTangentFrame((-_uvViewPosition), s1188, _uvUvp);
(s1188 = normalize(mul(transpose(s118b), vec3_ctor((s118a * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s102e))), sqrt(max(0.0500000007, (1.0 - dot(s118a, s118a))))))));
if ((s102b == 20))
{
if ((!gl_FrontFacing))
{
(s1188 = (-s1188));
}
(s1188 = normalize((s1188 + (((s118b[0] * se83.x) * 0.899999976) * se83.z))));
float3 s118c = s118b[1];
float s118d = (se83.y * 0.180000007);
(se83 = normalize(((s118c + (s1188 * s118d)) + 9.99999975e-06)));
}
if ((sc99 != 0.0))
{
float3 s118e = ddx((-_uvViewPosition));
float3 s118f = ddy((-_uvViewPosition));
float3 s1190 = cross(s118f, s1188);
float3 s1191 = cross(s1188, s118e);
float s1192 = dot(s118e, s1190);
float3 s1193 = (sign(s1192) * ((ddx(sc99) * s1190) + (ddy(sc99) * s1191)));
(s1188 = normalize(((abs(s1192) * s1188) + (clamp(s1193, (-abs(s1192)), abs(s1192)) * 1.0))));
}
}
(s1028 += ((((s1026.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s1188, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
if ((_uuInsieme > 0.5))
{
f_insieme_(s1026.xyz, s1185, s1186, s1188);
if ((seee > 0.0))
{
(s1026.w *= (1.0 - seee));
}
else
{
if ((seee < 0.0))
{
(s1026.w = max(s1026.w, (((-seee) * 0.939999998) * (1.0 - smoothstep(20.0, 50.0, _uvFogDepth)))));
}
}
float s1310 = {0};
if ((max(s1028.x, s1028.y) > 0.899999976))
{
(s1310 = _uuGiorno.y);
}
else
{
(s1310 = _uuGiorno.x);
}
(s1028 *= s1310);
}
_sPhysicalMaterial_0 s1194 = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s1194._udiffuseColor = s1026.xyz);
(s1194._udiffuseContribution = (s1026.xyz * (1.0 - s1186)));
(s1194._umetalness = s1186);
float3 s1195 = max(abs(ddx(s1189)), abs(ddy(s1189)));
float s1196 = max(max(s1195.x, s1195.y), s1195.z);
(s1194._uroughness = max(s1185, 0.0450000018));
(s1194._uroughness += s1196);
(s1194._uroughness = min(s1194._uroughness, 1.0));
(s1194._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s1194._uspecularColorBlended = lerp(s1194._uspecularColor, s1026.xyz, s1186));
(s1194._uspecularF90 = 1.0);
float3 s1197 = (-_uvViewPosition);
float3 s1198 = s1188;
float3 s1311 = {0, 0, 0};
if (_uisOrthographic)
{
(s1311 = float3(0.0, 0.0, 1.0));
}
else
{
(s1311 = normalize(_uvViewPosition));
}
float3 s1199 = s1311;
float3 s119a = {0.0, 0.0, 0.0};
float s119b = clamp(dot(s1198, s1199), 0.0, 1.0);
(s1194._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s1194._uroughness, s119b), 0.0).xy);
float s119c = (s1194._udfg.x + s1194._udfg.y);
(s1194._umultiScatteringCompensation = (1.0 + (s1194._uspecularColorBlended * ((1.0 / s119c) - 1.0))));
_sIncidentLight_0 s119d = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s119e = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s119f = {0, 0, 0, 0, 0, 0};
(s119e = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s119e, s119d);
(s119f = _udirectionalLightShadows[0]);
if (_ureceiveShadow)
{
float2 s11a0 = abs((_uvDirectionalShadowCoord[0].xy - 0.5));
float s11a1 = max(s11a0.x, s11a0.y);
float s11a2 = _udirectionalLightShadows[1]._ushadowIntensity;
float s1312 = {0};
if ((s11a2 > 0.0))
{
(s1312 = smoothstep(0.270000011, 0.370000005, s11a1));
}
else
{
(s1312 = smoothstep(0.430000007, 0.495000005, s11a1));
}
float s11a3 = s1312;
float s11a4 = {1.0};
if ((s11a3 < 1.0))
{
(s11a4 = f_getShadow_float4(_udirectionalShadowMap[0], s119f._ushadowMapSize, 1.0, s119f._ushadowBias, s119f._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
bool s1313 = (s11a3 > 0.0);
if (s1313)
{
(s1313 = (s11a2 <= 0.0));
}
if (s1313)
{
(s11a4 = lerp(s11a4, 1.0, s11a3));
}
else
{
if ((s11a3 > 0.0))
{
float2 s11a5 = abs((_uvDirectionalShadowCoord[1].xy - 0.5));
float s11a6 = (1.0 - smoothstep(0.419999987, 0.49000001, max(s11a5.x, s11a5.y)));
if ((s11a6 > 0.0))
{
(s11a4 = (lerp(s11a4, 1.0, s11a3) * lerp(1.0, f_getShadow_float4(_udirectionalShadowMap[1], _udirectionalLightShadows[1]._ushadowMapSize, 1.0, _udirectionalLightShadows[1]._ushadowBias, 1.0, _uvDirectionalShadowCoord[1]), (s11a3 * s11a6))));
}
}
}
(s119d._ucolor *= s11a4);
}
if ((_uuInsieme > 0.5))
{
(s119d._ucolor *= seb4);
}
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s119d, s1197, s1198, s1199, s119a, s1194, s1027);
(s119e = _udirectionalLights[1]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s119e, s119d);
(s119f = _udirectionalLightShadows[1]);
if ((_uuInsieme > 0.5))
{
(s119d._ucolor *= seb4);
}
float3 s11a7 = f_getAmbientLightIrradiance(_uambientLightColor);
if ((_uuInsieme > 0.5))
{
float3 s11a8 = normalize(mul(s1198, transpose(mat3_ctor(_uviewMatrix))));
(s11a7 = (f_luceCielo(s11a8, seb4) * seb3));
if ((_uuGiorno.w > 0.00999999978))
{
float3 s11a9 = (_ucameraPosition + _uvFoschiaDir);
(s11a7 += ((f_luceCase(s11a9, s11a8) * _uuGiorno.w) + f_luceLumi(s11a9, s11a8)));
}
}
(s11a7 += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s1198));
float3 s11aa = s1198;
float3 s11ab = f_getIndirectLightRadiance(reflect((-s1199), s11aa), s11aa, s1194._uroughness);
float3 s11ac = {0.0, 0.0, 0.0};
if ((_uuInsieme < 0.5))
{
(s11a7 += f_getIBLIrradiance(s1198));
}
float3 s11ad = {0, 0, 0};
bool s1314 = (_uuInsieme > 0.5);
if (s1314)
{
(s1314 = (s1194._uroughness > 0.620000005));
}
if (s1314)
{
(s11ad = ((f_luceCielo(normalize(mul(lerp(reflect((-s1199), s1198), s1198, (s1194._uroughness * s1194._uroughness)), transpose(mat3_ctor(_uviewMatrix)))), seb4) * 0.318309873) * _uenvMapIntensity));
}
else
{
(s11ad = f_getIBLRadiance(s1199, s1198, s1194._uroughness));
}
if ((_uuInsieme > 0.5))
{
(s11ad *= (seb3 * (0.449999988 + (0.550000012 * seb4))));
}
(s11ab += s11ad);
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s11a7, s1197, s1198, s1199, s119a, s1194, s1027);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s11ab, s11ac, s1197, s1198, s1199, s119a, s1194, s1027);
f_luceStoffa__sReflectedLight_0(s1027, s1188, _uvViewPosition, sc93, s1185, sc97);
(s1027._uindirectDiffuse *= sc96);
(s1027._uindirectSpecular *= (sc96 * sc96));
bool s1317 = (s102b == 8);
if (s1317)
{
(s1317 = (_uvUvp.x > 0.200000003));
}
bool s1316 = s1317;
if (s1316)
{
(s1316 = (_uvUvp.y > 0.870000005));
}
bool s1315 = s1316;
if (s1315)
{
(s1315 = (s102e < 5.0));
}
if (s1315)
{
float3 s11ae = normalize(_uvViewPosition);
float s11af = dot(s1188, normalize((s11ae + float3(-0.360000014, 0.340000004, 0.819999993))));
float s11b0 = dot(s1188, normalize((s11ae + float3(0.180000007, -0.349999994, 0.910000026))));
float s11b1 = ((1.0 - smoothstep(1.79999995, 5.0, s102e)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s11b2 = clamp((dot((s1027._uindirectDiffuse + s1027._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s1026.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s1027._uindirectSpecular += ((s11b1 * s11b2) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s11af)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s11b0)))));
}
bool s1318 = (s102b == 20);
if (s1318)
{
(s1318 = (se85 > 0.0));
}
if (s1318)
{
float3 s11b3 = normalize(_uvViewPosition);
float3 s11b4 = normalize((_udirectionalLights[0]._udirection + s11b3));
float s11b5 = clamp((dot(s1027._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s1026.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s11b6 = dot(se83, s11b4);
float s11b7 = dot(normalize((se83 - (s1188 * 0.159999996))), s11b4);
(s1027._udirectSpecular *= 0.349999994);
(s1027._udirectSpecular += (((_udirectionalLights[0]._ucolor * se85) * s11b5) * ((0.0399999991 * pow(max(0.0, (1.0 - (s11b6 * s11b6))), 46.0)) + (((s1026.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s11b7 * s11b7))), 12.0)))));
float3 s11b8 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s11b9 = dot(se83, normalize((s11b8 + s11b3)));
float s1331 = max(0.0, (1.0 - (s11b9 * s11b9)));
(s1027._uindirectSpecular += (((((se85 * sc96) * s1027._uindirectDiffuse) / (s1026.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s1331 * s1331) * s1331) * s1331) * s1331) * s1331) * s1331) * s1331) * s1331)));
}
{
float3 s11ba = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s11bb = max(0.0, dot(_udirectionalLights[0]._udirection, s11ba));
float s11bc = (0.5 - (0.5 * dot(s1188, s11ba)));
bool s1319 = (s102b >= 7);
if (s1319)
{
(s1319 = (s102b <= 9));
}
bool s11bd = s1319;
float s131a = {0};
if (s11bd)
{
(s131a = 0.949999988);
}
else
{
(s131a = 0.25999999);
}
(s1027._uindirectDiffuse += (((((((s1026.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s11bb) * s11bc) * s131a) * lerp(1.0, sc96, 0.600000024)));
if (s11bd)
{
float s11be = dot(s1188, _udirectionalLights[0]._udirection);
float s131b = {0};
if ((s102b == 7))
{
(s131b = 1.0);
}
else
{
float s131c = {0};
if ((s102b == 8))
{
(s131c = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s131c = 0.0);
}
(s131b = s131c);
}
(s1027._udirectDiffuse += ((((((s1026.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s131b)) * smoothstep(-0.319999993, 0.0199999996, s11be)) * smoothstep(0.550000012, 0.0799999982, s11be)) * sc96));
}
}
{
float s1332 = (1.0 - clamp(dot(s1188, normalize(_uvViewPosition)), 0.0, 1.0));
float s11bf = ((s1332 * s1332) * s1332);
(s1027._uindirectDiffuse *= (1.0 + ((((1.0 - sc93) * sc97) * s11bf) * 1.60000002)));
bool s131d = (s102b >= 7);
if (s131d)
{
(s131d = (s102b <= 9));
}
if (s131d)
{
float s131e = {0};
if ((s102b == 7))
{
(s131e = 0.800000012);
}
else
{
(s131e = 2.0);
}
(s1027._udirectDiffuse += (((s1026.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s11bf) * s131e));
}
}
float3 s11c0 = (s1027._udirectDiffuse + s1027._uindirectDiffuse);
float3 s11c1 = (s1027._udirectSpecular + s1027._uindirectSpecular);
float3 s11c2 = ((s11c0 + s11c1) + s1028);
(out_pc_fragColor = vec4_ctor(s11c2, s1026.w));
if ((_uuInsieme > 0.5))
{
(out_pc_fragColor.xyz = f_aria_(out_pc_fragColor.xyz));
}
if ((_uuLineare < 0.5))
{
(out_pc_fragColor.xyz = f_toneMapping(out_pc_fragColor.xyz));
}
if ((_uuLineare < 0.5))
{
(out_pc_fragColor = f_linearToOutputTexel_float4(out_pc_fragColor));
}
float s11c3 = (1.0 - exp(((((-_ufogDensity) * _ufogDensity) * _uvFogDepth) * _uvFogDepth)));
if ((_uuInsieme < 0.5))
{
(out_pc_fragColor.xyz = lerp(out_pc_fragColor.xyz, _ufogColor, s11c3));
}
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
